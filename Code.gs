const DESIGN_EXPORTS_FOLDER_ID = '1wkTpVK2c1z1-Re8vKGZV75hohVg-Kom4';
const SHEET_NAME = 'Portfolio Items';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Portfolio Sync')
    .addItem('Sync Now', 'syncPortfolioFromDrive')
    .addToUi();
}

function syncPortfolioFromDrive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet "' + SHEET_NAME + '" not found.');

  const lastRow = sheet.getLastRow();
  const existingRows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 13).getValues() : [];

  const existingById = {};
  for (let i = 0; i < existingRows.length; i++) {
    const id = existingRows[i][0];
    if (id) {
      existingById[id] = {
        rowNum: i + 2,
        createdDate: existingRows[i][7]
      };
    }
  }

  const rootFolder = DriveApp.getFolderById(DESIGN_EXPORTS_FOLDER_ID);
  const entityFolders = rootFolder.getFolders();
  const seenIds = {};
  const newRows = [];

  while (entityFolders.hasNext()) {
    const entityFolder = entityFolders.next();
    const entityName = entityFolder.getName();

    const rootFiles = entityFolder.getFiles();
    while (rootFiles.hasNext()) {
      const f = rootFiles.next();
      const id = f.getId();
      seenIds[id] = true;
      const created = existingById[id]?.createdDate || formatDate_(f.getDateCreated());
      upsertRow_(sheet, existingById, newRows, id, [
        id, f.getName(), entityName, 'Local / Non-Canva', getExtension_(f.getName()), 1,
        'https://drive.google.com/file/d/' + id + '/view',
        created, formatDate_(f.getLastUpdated()), 'Active'
      ]);
    }

    const subFolders = entityFolder.getFolders();
    while (subFolders.hasNext()) {
      const sub = subFolders.next();
      if (sub.getName() === 'Canva') {
        const canvaDesigns = sub.getFolders();
        while (canvaDesigns.hasNext()) {
          const designFolder = canvaDesigns.next();
          const id = designFolder.getId();
          seenIds[id] = true;
          const stats = getFolderStats_(designFolder);
          const created = existingById[id]?.createdDate || formatDate_(designFolder.getDateCreated());
          upsertRow_(sheet, existingById, newRows, id, [
            id, designFolder.getName(), entityName, 'Canva', stats.types, stats.count,
            'https://drive.google.com/drive/folders/' + id,
            created, formatDate_(designFolder.getLastUpdated()), 'Active'
          ]);
        }
      } else {
        const id = sub.getId();
        seenIds[id] = true;
        const stats = getFolderStats_(sub);
        const created = existingById[id]?.createdDate || formatDate_(sub.getDateCreated());
        upsertRow_(sheet, existingById, newRows, id, [
          id, sub.getName(), entityName, 'Local / Non-Canva', stats.types || 'Folder', stats.count || 1,
          'https://drive.google.com/drive/folders/' + id,
          created, formatDate_(sub.getLastUpdated()), 'Active'
        ]);
      }
    }
  }

  for (const id in existingById) {
    if (!seenIds[id]) {
      sheet.getRange(existingById[id].rowNum, 10).setValue('Removed from Drive');
    }
  }

  if (newRows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, 13).setValues(newRows);
  }
}

function upsertRow_(sheet, existingById, newRows, id, colsAtoJ) {
  if (existingById[id]) {
    sheet.getRange(existingById[id].rowNum, 1, 1, 10).setValues([colsAtoJ]);
  } else {
    newRows.push(colsAtoJ.concat(['', '', '']));
  }
}

function getFolderStats_(folder) {
  const files = folder.getFiles();
  let count = 0;
  const extSet = {};
  while (files.hasNext()) {
    count++;
    const ext = getExtension_(files.next().getName());
    if (ext) extSet[ext] = true;
  }
  return { count: count, types: Object.keys(extSet).join('/') || 'Folder' };
}

function getExtension_(name) {
  const parts = name.split('.');
  return parts.length > 1 ? parts.pop().toUpperCase() : '';
}

function formatDate_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}
