# flow-portfolio-sync

Google Apps Script that syncs your Google Drive `Design Exports` hierarchy (`<Entity>/Canva/<Design>` + local exports) into a structured **Portfolio Database** Google Sheet without overwriting manual columns (`Portfolio Status`, `Category / Tags`, `Notes / Client`) or locked-in `Created Date` values.

## Setup
1. Open your **Portfolio Database** Google Sheet.
2. Go to **Extensions → Apps Script** and paste [`Code.gs`](./Code.gs).
3. Save (`Ctrl + S`) and run `syncPortfolioFromDrive()` once to authorize.
4. Go to **Triggers → + Add Trigger** → `syncPortfolioFromDrive` → **Time-driven** → every 15 minutes (or hourly).

## Schema (`Portfolio Items!A:M`)
| Col | Field | Managed By |
| :---: | :--- | :--- |
| A | `Drive ID` | Auto (Unique key) |
| B | `Title` | Auto |
| C | `Entity` | Auto |
| D | `Source` | Auto (`Canva` / `Local / Non-Canva`) |
| E | `File Type` | Auto |
| F | `Files / Pages` | Auto |
| G | `Drive Link` | Auto |
| H | `Created Date` | Locked once set |
| I | `Last Modified` | Auto |
| J | `Sync State` | Auto (`Active` / `Removed from Drive`) |
| K | `Portfolio Status` | Manual |
| L | `Category / Tags` | Manual |
| M | `Notes / Client` | Manual |
