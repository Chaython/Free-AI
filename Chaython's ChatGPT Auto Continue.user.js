// ==UserScript==
// @name         Chaython's ChatGPT Auto Continue
// @namespace    https://chatgpt.com/
// @version      1.3.1
// @author       Chaython
// @description  Adds manual Continue Now control and shortcut, plus automatic continuation for clear response cut-offs.
// @homepageURL  https://github.com/Chaython/Free-AI
// @updateURL    https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20ChatGPT%20Auto%20Continue.user.js
// @downloadURL  https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20ChatGPT%20Auto%20Continue.user.js
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const MAX_CONTINUES_PER_TURN = 8;
  const CHECK_INTERVAL_MS = 1500;
  const CLICK_COOLDOWN_MS = 7000;
  const STOPPED_SETTLE_MS = 10000;

  let lastTurn = null;
  let continueCount = 0;
  let lastActionAt = 0;
  let lastText = '';
  let lastTextChangeAt = 0;
  let handledText = '';
  let scheduledCheck = null;

  const log = (...args) => console.info('[ChatGPT Auto Continue]', ...args);
  const normalize = value => (value || '').replace(/\s+/g, ' ').trim().toLowerCase();

  function isVisible(element) {
    if (!element || !element.isConnected) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' &&
      style.opacity !== '0' && rect.width > 0 && rect.height > 0;
  }

  function buttonLabel(button) {
    return normalize([
      button.innerText,
      button.getAttribute('aria-label'),
      button.getAttribute('data-testid'),
      button.getAttribute('title')
    ].filter(Boolean).join(' '));
  }

  function getLatestAssistantTurn() {
    // Current ChatGPT turn wrappers, followed by older/alternate layouts.
    const currentTurns = [...document.querySelectorAll('main section[data-turn="assistant"]')]
      .filter(isVisible);
    if (currentTurns.length) return currentTurns[currentTurns.length - 1];

    const turns = [...document.querySelectorAll(
      'main [data-testid^="conversation-turn-"], main article'
    )].filter(isVisible);
    for (let i = turns.length - 1; i >= 0; i--) {
      const turn = turns[i];
      if (turn.querySelector('[data-message-author-role="assistant"]') ||
          normalize(turn.getAttribute('data-message-author-role')) === 'assistant') return turn;
    }

    const messages = [...document.querySelectorAll(
      'main [data-message-author-role="assistant"]'
    )].filter(isVisible);
    return messages[messages.length - 1]?.closest(
      'section[data-turn="assistant"], [data-testid^="conversation-turn-"], article'
    ) || messages[messages.length - 1] || null;
  }

  function assistantText(turn) {
    const node = turn?.matches('[data-message-author-role="assistant"]')
      ? turn
      : turn?.querySelector('[data-message-author-role="assistant"]') || turn;
    return (node?.innerText || node?.textContent || '').trim();
  }

  function isGenerating() {
    return [...document.querySelectorAll('main button')].filter(isVisible).some(button => {
      const label = buttonLabel(button);
      return label.includes('stop generating') || label.includes('stop streaming') ||
        button.getAttribute('data-testid') === 'stop-button';
    });
  }

  function findContinueButton(turn) {
    if (!turn) return null;
    const buttons = [...turn.querySelectorAll('button, [role="button"]')].filter(isVisible);
    return buttons.find(button => {
      const label = buttonLabel(button);
      return label.includes('continue generating') ||
        label.includes('continue response') ||
        label.includes('continue generation') ||
        label === 'continue-button' ||
        normalize(button.innerText || button.textContent) === 'continue';
    }) || null;
  }

  function findComposer() {
    const selectors = [
      'form[data-chatgpt-composer] [contenteditable="true"][data-composer-markdown][role="textbox"]',
      'form[data-chatgpt-composer] [contenteditable="true"][role="textbox"]',
      '#prompt-textarea[contenteditable="true"]',
      'textarea[name="prompt-textarea"]',
      'textarea#mobile-composer-prompt',
      'main textarea',
      'main [contenteditable="true"][role="textbox"]',
      'main [role="textbox"]'
    ];
    for (const selector of selectors) {
      const element = [...document.querySelectorAll(selector)].find(isVisible);
      if (element && !element.closest('[data-message-author-role="assistant"]') &&
          !element.disabled && element.getAttribute('aria-disabled') !== 'true') {
        return element;
      }
    }
    return null;
  }

  function composerText(composer) {
    if (!composer) return '';
    return (('value' in composer ? composer.value : composer.innerText || composer.textContent) || '').trim();
  }

  function setComposerText(composer, value) {
    composer.focus();
    if (composer instanceof HTMLTextAreaElement || composer instanceof HTMLInputElement) {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(composer), 'value')?.set;
      if (setter) setter.call(composer, value);
      else composer.value = value;
      composer.dispatchEvent(new InputEvent('input', {
        bubbles: true, inputType: 'insertText', data: value
      }));
      return;
    }

    // Use the editor's input path rather than replacing React/ProseMirror DOM nodes.
    composer.focus();
    const inserted = document.execCommand('insertText', false, value);
    if (!inserted && composerText(composer) !== value) return false;
    composer.dispatchEvent(new InputEvent('input', {
      bubbles: true, inputType: 'insertText', data: value
    }));
    return true;
  }

  function sendComposer(composer) {
    const selectors = [
      'button[type="submit"][aria-label="Send"]',
      'button#composer-submit-button',
      'button[aria-label="Send message"]',
      'button[aria-label="Send prompt"]',
      '[data-testid="send-button"]'
    ];
    const root = composer.closest('form[data-chatgpt-composer]') ||
      composer.closest('form') || document.querySelector('main') || document;
    for (const selector of selectors) {
      const button = [...root.querySelectorAll(selector)].find(isVisible);
      if (button && !button.disabled && button.getAttribute('aria-disabled') !== 'true') {
        button.click();
        return true;
      }
    }
    return false;
  }

  function looksClearlyTruncated(text) {
    const clean = text.trim();
    if (clean.length < 160) return false;
    const lastLine = clean.split('\n').filter(line => line.trim()).pop() || '';
    // Do not infer a cut-off merely because the last character is a word character.
    if (/\`\`\`\s*$/.test(clean) || /[.!?。！？][”’"')\]]*\s*$/.test(lastLine)) return false;
    return /[,;:—–…([{\/]\s*$/.test(lastLine) ||
      /\b(the|a|an|and|or|but|because|with|to|of|for|in|on|that|which|as|is|are|was|were|will|would|can|could|should|if|when|while|from|by|into|such|including|e\.g\.)$/i.test(lastLine);
  }

  function actOnStoppedResponse(turn, text) {
    if (continueCount >= MAX_CONTINUES_PER_TURN) return;
    const now = Date.now();
    if (now - lastActionAt < CLICK_COOLDOWN_MS) return;

    const button = findContinueButton(turn);
    if (button && !button.disabled && button.getAttribute('aria-disabled') !== 'true') {
      lastActionAt = now;
      continueCount++;
      handledText = text;
      log('Clicking visible Continue control (' + continueCount + '/' + MAX_CONTINUES_PER_TURN + ').');
      button.click();
      return;
    }

    // Fallback is deliberately narrow: never send a speculative message for an
    // ordinary completed answer, and never overwrite anything the user typed.
    if (now - lastTextChangeAt < STOPPED_SETTLE_MS ||
        !looksClearlyTruncated(text) || handledText === text) return;

    const composer = findComposer();
    if (!composer || composerText(composer) !== '') return;

    const inserted = setComposerText(composer, 'continue');
    if (inserted === false || normalize(composerText(composer)) !== 'continue') {
      log('Fallback insertion could not be verified; not submitting.');
      return;
    }
    if (!sendComposer(composer)) {
      log('Fallback text inserted but no enabled Send control was found; left unsent.');
      return;
    }

    lastActionAt = now;
    continueCount++;
    handledText = text;
    log('Submitted fallback continuation (' + continueCount + '/' + MAX_CONTINUES_PER_TURN + ').');
  }

  function manualContinue() {
    const turn = getLatestAssistantTurn();
    if (!turn) {
      log('No assistant response was found to continue.');
      return;
    }
    if (isGenerating()) {
      log('ChatGPT is still generating; manual continuation was not triggered.');
      return;
    }

    const visibleButton = findContinueButton(turn);
    if (visibleButton && !visibleButton.disabled &&
        visibleButton.getAttribute('aria-disabled') !== 'true') {
      visibleButton.click();
      log('Manual: clicked ChatGPT\'s visible Continue control.');
      return;
    }

    const composer = findComposer();
    if (!composer) {
      log('Manual continuation unavailable: composer not found.');
      return;
    }
    if (composerText(composer) !== '') {
      log('Manual continuation cancelled: composer is not empty, so your draft was left untouched.');
      return;
    }

    const inserted = setComposerText(composer, 'continue');
    if (inserted === false || normalize(composerText(composer)) !== 'continue') {
      log('Manual continuation text could not be verified; not submitting.');
      return;
    }
    if (!sendComposer(composer)) {
      log('Manual continuation text inserted, but no enabled Send control was found; left unsent.');
      return;
    }
    log('Manual: submitted "continue".');
  }

  function addManualControls() {
    if (document.getElementById('chaython-auto-continue-button')) return;

    const button = document.createElement('button');
    button.id = 'chaython-auto-continue-button';
    button.type = 'button';
    button.textContent = 'Continue Now';
    button.title = 'Continue the latest stopped ChatGPT response (Alt+Shift+C)';
    Object.assign(button.style, {
      position: 'fixed',
      right: '22px',
      bottom: '22px',
      zIndex: '2147483647',
      padding: '10px 15px',
      border: '1px solid rgba(255,255,255,.22)',
      borderRadius: '999px',
      background: '#2563eb',
      color: '#fff',
      font: '600 13px/1.2 system-ui, sans-serif',
      boxShadow: '0 3px 14px rgba(0,0,0,.28)',
      cursor: 'pointer'
    });
    button.addEventListener('mouseenter', () => { button.style.background = '#1d4ed8'; });
    button.addEventListener('mouseleave', () => { button.style.background = '#2563eb'; });
    button.addEventListener('click', manualContinue);
    document.body.appendChild(button);
  }

  document.addEventListener('keydown', event => {
    if (!(event.altKey && event.shiftKey && event.code === 'KeyC') ||
        event.ctrlKey || event.metaKey || event.repeat) return;
    const active = document.activeElement;
    const typing = active && (
      active.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) ||
      active.getAttribute?.('role') === 'textbox'
    );
    if (typing) return;
    event.preventDefault();
    manualContinue();
  }, true);

  addManualControls();
  new MutationObserver(addManualControls).observe(document.documentElement, {
    childList: true, subtree: true
  });

  function checkAndContinue() {
    scheduledCheck = null;
    const turn = getLatestAssistantTurn();
    if (!turn) return;
    const text = assistantText(turn);
    if (!text) return;

    if (turn !== lastTurn) {
      lastTurn = turn;
      continueCount = 0;
      lastActionAt = 0;
      lastText = '';
      lastTextChangeAt = Date.now();
      handledText = '';
    }

    if (text !== lastText) {
      lastText = text;
      lastTextChangeAt = Date.now();
      return;
    }
    if (isGenerating()) return;
    actOnStoppedResponse(turn, text);
  }

  function scheduleCheck() {
    if (scheduledCheck !== null) return;
    scheduledCheck = setTimeout(checkAndContinue, 350);
  }

  const observer = new MutationObserver(scheduleCheck);
  observer.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['aria-label', 'data-testid', 'disabled', 'aria-disabled']
  });
  setInterval(checkAndContinue, CHECK_INTERVAL_MS);
  log('v1.2.0 loaded. Watching for stopped responses and Continue controls.');
})();
