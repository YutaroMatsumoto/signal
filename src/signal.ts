// ==============================
// Step 1: Signal を自作する
// ==============================

// --- 自動追跡の心臓部 ---
// 「今どのエフェクトが実行中か」を追跡するグローバル変数
let currentEffect: (() => void) | null = null;

// --- createSignal: 値を持つリアクティブな箱 ---
function createSignal<T>(initialValue: T): [() => T, (newValue: T) => void] {
  let value = initialValue;
  const subscribers = new Set<() => void>();

  // getter: 値を読む。実行中のエフェクトがあれば自動登録する
  const get = (): T => {
    console.log("get")
    // MEMO: ここが肝？なんでここでsubscribersにcurrentEffectを追加するのか？
    if (currentEffect) {
      console.log("get if", { currentEffect, subscribers })
      subscribers.add(currentEffect);
    }
    return value;
  };

  // setter: 値を書き換えて、登録済みのエフェクトを再実行する
  const set = (newValue: T): void => {
    value = newValue;
    for (const fn of subscribers) {
      fn();
    }
  };

  return [get, set];
}

// --- createEffect: Signalの変化に自動で反応する関数 ---
function createEffect(fn: () => void): void {
  const execute = () => {
    currentEffect = execute; // 「今は自分が実行中」とマーク
    fn();                    // fn内でsignalのgetが呼ばれると自動登録される
    currentEffect = null;    // マーク解除
  };
  execute(); // 初回実行（ここで依存関係が自動登録される）
}

import * as readline from 'node:readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question('\n' + question + '\n', (answer) => resolve(answer));
  });
}

async function main() {
  // ==============================
  // Step 2: Observerの株価シナリオをSignalで書き直す
  // ==============================

  console.log("=== Signal版 株価監視システム ===\n");

  // 株価をSignalとして定義（Subjectクラスは不要！）
  const [getToyotaPrice, setToyotaPrice] = createSignal(2500);

  // 投資家の判断ロジック（subscribe不要！signalを読むだけで自動登録される）
  await ask("createEffectを実行しますか？ (Enter で続行) ");
  // const priceTest = getToyotaPrice();
  // console.log({ priceTest });
  
  createEffect(() => {
    const price = getToyotaPrice();
    if (price <= 2200) {
      console.log(`  [投資家: 田中] トヨタ が目標価格 2200 以下！(現在: ${price}) → 買い注文`);
    } else {
      console.log(`  [投資家: 田中] トヨタ 現在: ${price} (様子見)`);
    }
  });

  // await ask("createEffectを実行しますか？ (Enter で続行) ");
  // createEffect(() => {
  //   const price = getToyotaPrice();
  //   if (price <= 2400) {
  //     console.log(`  [投資家: 鈴木] トヨタ が目標価格 2400 以下！(現在: ${price}) → 買い注文`);
  //   } else {
  //     console.log(`  [投資家: 鈴木] トヨタ 現在: ${price} (様子見)`);
  //   }
  // });

  // await ask("createEffectを実行しますか？ (Enter で続行) ");
  // createEffect(() => {
  //   const price = getToyotaPrice();
  //   if (price > 2600) {
  //     console.log(`  [アラート] トヨタ が閾値 2600 を超過！(現在: ${price})`);
  //   }
  // });

  // // 価格変更（setするだけで全エフェクトが自動再実行される）
  // await ask("価格: 2500 → 2600 を実行しますか？ (Enter で続行) ");
  // console.log("\n--- 価格: 2500 → 2600 ---");
  // setToyotaPrice(2600);

  // await ask("価格: 2600 → 2700 を実行しますか？ (Enter で続行) ");
  // console.log("\n--- 価格: 2600 → 2700 ---");
  // setToyotaPrice(2700);

  // await ask("価格: 2700 → 2100 を実行しますか？ (Enter で続行) ");
  // console.log("\n--- 価格: 2700 → 2100 ---");
  // setToyotaPrice(2100);

  // ==============================
  // Step 3: Signal ならではの機能 — derived (計算値)
  // ==============================

  // console.log("\n\n=== Derived（派生値）のデモ ===\n");

  // const [quantity, setQuantity] = createSignal(10);  // 保有株数
  // const [unitPrice, setUnitPrice] = createSignal(300); // 単価

  // // derived: 他のSignalから自動計算される値
  // // 特別なAPIは不要。createEffectの中でsignalを読むだけ
  // createEffect(() => {
  //   const total = quantity() * unitPrice();
  //   console.log(`  保有株数: ${quantity()}, 単価: ${unitPrice()} → 合計: ${total}`);
  // });

  // console.log("\n--- 株数を変更: 10 → 20 ---");
  // setQuantity(20);    // => 合計が自動再計算される

  // console.log("\n--- 単価を変更: 300 → 500 ---");
  // setUnitPrice(500);  // => 合計が自動再計算される

  rl.close();
}

main();
