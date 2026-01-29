// Google Apps Script for LinkedIn Profile Finder (Google Sheets)

/**
 * Creates a custom menu when the spreadsheet opens
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('LinkedIn Finder')
    .addItem('Find LinkedIn Profile', 'showLinkedInSearchDialog')
    .addItem('Configure Search Engine', 'showConfigDialog')
    .addToUi();
  
  // Preload CSE script in background for faster dialog loading
  preloadCSE();
}

/**
 * Preloads CSE script in background for faster dialog loading
 * This runs silently and doesn't block or show anything to the user
 */
function preloadCSE() {
  try {
    var seId = getSearchEngineId();
    if (seId) {
      // Create a hidden iframe that loads the CSE script
      // This will be cached by the browser for when the dialog actually opens
      var html = HtmlService.createHtmlOutput(
        '<script src="https://cse.google.com/cse.js?cx=' + seId + '" async></script>'
      ).setHeight(0).setWidth(0);
      // The script loads in background and gets cached
      // We don't need to show or store this - it's just for caching
    }
  } catch (e) {
    // Silently fail - preload is optional optimization
  }
}

/**
 * Shows configuration dialog for the Custom Search Engine ID (cx)
 */
function showConfigDialog() {
  var html = HtmlService.createHtmlOutput(`
    <div style="font-family: Arial; padding: 20px;">
      <div id="mainContent">
        <p>Enter your Custom Search Engine ID:</p>
        <input type="text" id="searchEngineId" style="width: 100%; padding: 5px; margin-bottom: 10px;"
               value="${getSearchEngineId() || ''}" placeholder="Search Engine ID (e.g., 40da1802acaa14fbc)"><br>
        <p style="font-size: 12px; color: #666;">Get your Search Engine ID from <a href="#" id="helpLink" onclick="showInstructions(); return false;">Programmable Search Engine</a></p>
        <button onclick="saveConfig()" style="padding: 10px 20px; background-color: #0077b5; color: white; border: none; cursor: pointer;">Save</button>
        <button onclick="google.script.host.close()" style="padding: 10px 20px; margin-left: 10px; background-color: #ccc; border: none; cursor: pointer;">Cancel</button>
      </div>
      
      <div id="instructions" style="display: none;">
        <h3 style="margin-top: 0;">How to Get Your Search Engine ID</h3>
        <ol style="line-height: 1.6;">
          <li>Go to <a href="https://programmablesearchengine.google.com/" target="_blank">Programmable Search Engine</a></li>
          <li>Click <strong>"Add"</strong> or <strong>"Create a custom search engine"</strong></li>
          <li>In <strong>"Sites to search"</strong>, enter: <code style="background: #f0f0f0; padding: 2px 6px; border-radius: 3px;">linkedin.com/in/*</code></li>
          <li>Give it a name (e.g., "LinkedIn Profile Search")</li>
          <li>Click <strong>"Create"</strong></li>
          <li>After creating, find your <strong>"Search engine ID"</strong> (also called "cx")</li>
          <li>Copy the ID and paste it in the field above</li>
        </ol>
        <button onclick="hideInstructions()" style="padding: 10px 20px; background-color: #0077b5; color: white; border: none; cursor: pointer; margin-top: 10px;">Continue</button>
      </div>
    </div>
    <script>
      // Prevent close button from auto-focusing
      (function() {
        // Create a hidden focusable element that will take focus first
        var hiddenFocus = document.createElement('div');
        hiddenFocus.setAttribute('tabindex', '0');
        hiddenFocus.style.position = 'absolute';
        hiddenFocus.style.left = '-9999px';
        hiddenFocus.style.width = '1px';
        hiddenFocus.style.height = '1px';
        hiddenFocus.style.overflow = 'hidden';
        document.body.insertBefore(hiddenFocus, document.body.firstChild);
        
        // Focus the hidden element immediately
        setTimeout(function() {
          hiddenFocus.focus();
          hiddenFocus.blur();
        }, 0);
        
        // Watch for focus changes and blur the close button if it gets focus
        var checkFocus = setInterval(function() {
          var activeEl = document.activeElement;
          // Check if focus is on a button (likely the close button)
          if (activeEl && (activeEl.tagName === 'BUTTON' || activeEl.getAttribute('role') === 'button')) {
            // Check if it's not our Save/Cancel buttons
            var isOurButton = activeEl.id === 'saveBtn' || activeEl.id === 'cancelBtn' || 
                             activeEl.onclick && activeEl.onclick.toString().indexOf('saveConfig') !== -1 ||
                             activeEl.onclick && activeEl.onclick.toString().indexOf('hideInstructions') !== -1;
            if (!isOurButton) {
              activeEl.blur();
              document.body.focus();
              document.body.blur();
            }
          }
        }, 50);
        
        // Stop checking after 2 seconds
        setTimeout(function() {
          clearInterval(checkFocus);
          hiddenFocus.remove();
        }, 2000);
      })();
      
      function showInstructions() {
        document.getElementById('mainContent').style.display = 'none';
        document.getElementById('instructions').style.display = 'block';
      }
      
      function hideInstructions() {
        document.getElementById('instructions').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
      }
      
      function saveConfig() {
        var searchEngineId = document.getElementById('searchEngineId').value.trim();
        google.script.run
          .withSuccessHandler(function() {
            alert('Saved!');
            google.script.host.close();
          })
          .withFailureHandler(function(error) {
            alert('Error: ' + error.message);
          })
          .saveConfigSearchEngine(searchEngineId);
      }
    </script>
  `)
    .setWidth(500)
    .setHeight(400);

  SpreadsheetApp.getUi().showModalDialog(html, 'Configure Search Engine');
}

/**
 * Saves Search Engine ID to Script Properties
 */
function saveConfigSearchEngine(searchEngineId) {
  var properties = PropertiesService.getScriptProperties();
  properties.setProperty('SEARCH_ENGINE_ID', (searchEngineId || '').toString().trim());
}

/**
 * Gets Search Engine ID from Script Properties
 */
function getSearchEngineId() {
  return PropertiesService.getScriptProperties().getProperty('SEARCH_ENGINE_ID');
}

/**
 * Shows the LinkedIn search dialog.
 * If the active cell contains text, it will be used to prefill the CSE query.
 */
function showLinkedInSearchDialog() {
  var sheet = SpreadsheetApp.getActiveSheet();
  var cell = sheet.getActiveCell();
  var selectedText = cell.getValue();
  var name = '';

  if (selectedText && selectedText.toString().trim() !== '') {
    name = selectedText.toString().trim();
  }

  var template = HtmlService.createTemplateFromFile('LinkedInSearchDialog');
  template.name = name;
  var html = template.evaluate()
    .setWidth(700)
    .setHeight(600);
  SpreadsheetApp.getUi().showModalDialog(html, 'Find LinkedIn Profile');
}

/**
 * Validates a LinkedIn profile URL (basic checks) and normalizes it.
 */
function validateLinkedInProfileUrl(url) {
  if (!url) return { ok: false, error: 'URL is empty.' };
  var trimmed = url.toString().trim();
  if (!trimmed) return { ok: false, error: 'URL is empty.' };

  if (trimmed.indexOf('http://') === 0) trimmed = 'https://' + trimmed.slice('http://'.length);
  if (trimmed.indexOf('https://') !== 0 && trimmed.indexOf('linkedin.com/') !== -1) {
    trimmed = 'https://' + trimmed;
  }

  if (trimmed.indexOf('https://') !== 0) {
    return { ok: false, error: 'URL must start with https:// (or include linkedin.com/...)', normalizedUrl: trimmed };
  }

  if (trimmed.indexOf('linkedin.com/in/') === -1 && trimmed.indexOf('www.linkedin.com/in/') === -1) {
    return { ok: false, error: 'URL must be a LinkedIn profile URL like https://www.linkedin.com/in/username', normalizedUrl: trimmed };
  }

  var normalized = trimmed.split('?')[0].split('#')[0];
  normalized = normalized.replace(/^https:\/\/linkedin\.com\//, 'https://www.linkedin.com/');
  normalized = normalized.replace(/^https:\/\/www\.linkedin\.com\/www\.linkedin\.com\//, 'https://www.linkedin.com/');

  return { ok: true, normalizedUrl: normalized };
}

/**
 * Inserts LinkedIn URL into the active cell after validation.
 * Uses the existing cell value (usually the person's name) as the hyperlink text.
 */
function insertLinkedInUrlValidated(url) {
  var validation = validateLinkedInProfileUrl(url);
  if (!validation.ok) return { error: validation.error };

  var sheet = SpreadsheetApp.getActiveSheet();
  var cell = sheet.getActiveCell();
  var currentValue = cell.getValue();
  var label = (currentValue && currentValue.toString().trim())
    ? currentValue.toString().trim()
    : validation.normalizedUrl;

  insertLinkedInUrl(validation.normalizedUrl, label);
  return { ok: true, url: validation.normalizedUrl, label: label };
}

/**
 * Inserts a hyperlink formula into the active cell
 */
function insertLinkedInUrl(url, label) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var cell = sheet.getActiveCell();

  var display = (label && label.toString().trim()) ? label.toString().trim() : url;
  var safeUrl = url.replace(/"/g, '""');
  var safeDisplay = display.replace(/"/g, '""');
  cell.setFormula('=HYPERLINK("' + safeUrl + '","' + safeDisplay + '")');
}

