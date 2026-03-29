export function openDB(dbName, primaryKey = "id", version = 1) {
  return new Promise((res, rej) => {
    const indexDB =
      window.indexedDB ||
      window.mozIndexDB ||
      window.webkitIndexedDb ||
      window.msIndexDB;

    let db = void 0;
    const request = indexDB.open(dbName, version);
    request.onsuccess = function (e) {
      db = e.target.result;
      console.log("db open successed");
      res(db);
    };
    request.onerror = function (e) {
      console.error("fair to open indexedDB!");
    };
    request.onupgradeneeded = function (e) {
      db = e.target.result;
      const storage = db.createObjectStore("user-table-columns", {
        keyPath: primaryKey,
        autoIncrement: true,
      });
      storage.createIndex("userIdAndRoute", ["userId", "route", "cacheId"], {
        unique: false,
      });
      storage.createIndex("columns", "columns", { unique: false });
    };
  });
}

export function addData(db, tableName, data) {
  return new Promise((res, rej) => {
    const request = db
      .transaction([tableName], "readwrite")
      .objectStore(tableName)
      .add(data);
    request.onsuccess = function (e) {
      res(request.result);
    };
    request.onerror = function (e) {
      console.error(e.target.error.message);
      rej(e.target.error.message);
    };
  });
}
export function readData(db, tableName, primaryValue) {
  return new Promise((res, rej) => {
    const transaction = db.transaction([tableName], "readonly");
    const stroage = transaction.objectStore(tableName);
    const request = stroage.get(primaryValue);
    request.onerror = (e) => {
      console.error(e.target.error.message);
      rej(e.target.error.message);
    };
    request.onsuccess = (e) => {
      if (!request.result) {
        console.warn(
          `the data in the table [${tableName}] cannot be found using the primary key value of [${primaryValue}]`
        );
        res(null);
      } else {
        res(request.result);
      }
    };
  });
}
export function updateData(db, tableName, primaryValue, data) {
  return new Promise(async (res, rej) => {
    const oldData = await readData(db, tableName, primaryValue);
    const request = db
      .transaction([tableName], "readwrite")
      .objectStore(tableName);
    request.put({ ...oldData, ...data });
    request.onsuccess = (e) => {
      res(primaryValue);
    };
    request.onerror = (e) => {
      rej(e.target.error.message);
    };
  });
}
export function readDataByIndexes(db, tableName, indexName, queryValues) {
  return new Promise((res, rej) => {
    const request = db
      .transaction([tableName], "readonly")
      .objectStore(tableName)
      .index(indexName)
      .openCursor(queryValues);
    request.onsuccess = (e) => {
      if (!e.target.result) {
        console.warn(
          `the data in the table [${tableName}] cannot be found using the index name [${indexName}] value of [${queryValues}]`
        );
        res(null);
      } else {
        res(request.result.value);
      }
    };
  });
}
