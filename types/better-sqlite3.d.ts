declare module 'better-sqlite3' {
  namespace Database {
    interface Options {
      readonly?: boolean;
      fileMustExist?: boolean;
    }

    interface Statement {
      all(...params: unknown[]): unknown[];
      get(...params: unknown[]): unknown;
    }

    interface Database {
      prepare(sql: string): Statement;
      close(): void;
    }
  }

  class Database implements Database.Database {
    constructor(filename: string, options?: Database.Options);
    prepare(sql: string): Database.Statement;
    close(): void;
  }

  export = Database;
}
