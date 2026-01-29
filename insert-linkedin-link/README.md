# Insert LinkedIn Link

Find and insert LinkedIn profile URLs directly in Google Sheets. Select a cell with a person's name, search for their LinkedIn profile using a Custom Search Engine, and insert it as a clickable hyperlink.

![LinkedIn Finder in Action](screenshot.png)

*The search dialog showing LinkedIn profile results*

## Setup

1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy `Code.gs` and `LinkedInSearchDialog.html` into your Apps Script project
4. Save the project
5. Refresh your Google Sheet

## Create a Programmable Search Engine (CSE)

1. Go to [Programmable Search Engine](https://programmablesearchengine.google.com/)
2. Create a new search engine
3. Set **Sites to search** to: `linkedin.com/in/*`
4. Create it, then copy the **Search engine ID** (also called the `cx` value)

## Configure the Search Engine ID in the Sheet

In your Google Sheet:

- Go to **LinkedIn Finder > Configure Search Engine**
- Paste your **Search engine ID**
- Click **Save**

## Usage

1. Put a person’s name in a cell (e.g. `Vivek Patel`)
2. Click that cell
3. Go to **LinkedIn Finder > Find LinkedIn Profile**
4. The popup opens and auto-searches using your CSE
5. Click the correct result
6. The script inserts a hyperlink into the cell:
   - **Link URL**: the LinkedIn profile
   - **Link text**: the cell’s existing text (the person’s name)

## Notes

- This does **not** use the Custom Search JSON API since it was deprecated Jan 2026.
