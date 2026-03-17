// ==============================
// Observer パターン - 株価監視システム
// ==============================

// --- Observer インターフェース ---
// 「通知を受け取れるもの」の契約
interface Observer {
  update(stockName: string, price: number): void;
}

// --- Subject インターフェース ---
// 「観察される側」の契約
interface Subject {
  subscribe(observer: Observer): void;
  unsubscribe(observer: Observer): void;
  notify(): void;
}

// ==============================
// Subject の実装: 株価 (StockMarket)
// 通知をする側。通知を受ける人たちを管理する。
// ==============================
class StockMarket implements Subject {
  private observers: Observer[] = []; // 通知を受ける人たち
  private stockName: string; // 株価の名前
  private price: number; // 株価の値

  constructor(stockName: string, initialPrice: number) {
    this.stockName = stockName;
    this.price = initialPrice;
  }

  subscribe(observer: Observer): void {
    this.observers.push(observer);
    console.log(`[${this.stockName}] Observer 登録: ${observer.constructor.name}`);
  }

  unsubscribe(observer: Observer): void {
    this.observers = this.observers.filter((o) => o !== observer);
    console.log(`[${this.stockName}] Observer 解除: ${observer.constructor.name}`);
  }

  // 全 Observer に通知
  notify(): void {
    for (const observer of this.observers) {
      observer.update(this.stockName, this.price);
    }
  }

  // 株価を更新すると自動通知
  setPrice(newPrice: number): void {
    console.log(`\n[${this.stockName}] 価格変更: ${this.price} → ${newPrice}`);
    this.price = newPrice;
    this.notify();
  }
}

// ==============================
// Observer の実装 1: 投資家
// ==============================
class Investor implements Observer {
  private name: string;
  private targetPrice: number;

  constructor(name: string, targetPrice: number) {
    this.name = name;
    this.targetPrice = targetPrice;
  }

  update(stockName: string, price: number): void {
    if (price <= this.targetPrice) {
      console.log(`  [投資家: ${this.name}] ${stockName} が目標価格 ${this.targetPrice} 以下になった！(現在: ${price}) → 買い注文を出す`);
    } else {
      console.log(`  [投資家: ${this.name}] ${stockName} の現在価格: ${price} (まだ様子見)`);
    }
  }
}

// ==============================
// Observer の実装 2: アラートシステム
// ==============================
class PriceAlertSystem implements Observer {
  private threshold: number;

  constructor(threshold: number) {
    this.threshold = threshold;
  }

  update(stockName: string, price: number): void {
    if (price > this.threshold) {
      console.log(`  [アラート] ⚠ ${stockName} が閾値 ${this.threshold} を超えました！(現在: ${price})`);
    }
  }
}

// ==============================
// Observer の実装 3: ログシステム
// ==============================
class PriceLogger implements Observer {
  private log: string[] = [];

  update(stockName: string, price: number): void {
    const entry = `${new Date().toISOString()} | ${stockName}: ${price}`;
    this.log.push(entry);
    console.log(`  [ロガー] 記録: ${entry}`);
  }

  getLog(): string[] {
    return this.log;
  }
}

// ==============================
// 動作確認
// ==============================

const toyota = new StockMarket("トヨタ", 2500);

const investor1 = new Investor("田中", 2200);    // 2200以下になったら買う
const investor2 = new Investor("鈴木", 2400);    // 2400以下になったら買う
const alertt = new PriceAlertSystem(2600);         // 2600超えでアラート
const logger = new PriceLogger();                 // 全変動を記録

// Observer を登録
toyota.subscribe(investor1);
toyota.subscribe(investor2);
toyota.subscribe(alertt);
toyota.subscribe(logger);

// 価格変動をシミュレート
toyota.setPrice(2600);  // investor2 が反応, alert も発火
toyota.setPrice(2700);  // alert が発火
toyota.setPrice(2100);  // investor1 と investor2 が反応

// investor2 が退場
toyota.unsubscribe(investor2);

toyota.setPrice(2300);  // investor2 はもう通知されない

console.log("\n=== ログ一覧 ===");
logger.getLog().forEach((entry) => console.log(entry));
