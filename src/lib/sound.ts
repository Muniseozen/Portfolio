// サイトの音（BGM・タイピング音）のオン・オフ。初期はオンで、ナビのボタンでオフにできる
const EVENT = "sound-change";
let on = true;
// 最初にクリック・キー入力したか（「Click to start」。これより前はスクロールもさせず、Scroll の案内も出さない）
let started = false;

// ブラウザはクリック・キー入力などの操作前の再生を止めるため、操作のたびにもう一度再生させる
// （1回目で失敗しても次の操作で鳴るように。すでに鳴っていれば何も変わらない）
if (typeof window !== "undefined") {
  const retry = () => { started = true; window.dispatchEvent(new Event(EVENT)); };
  for (const type of ["pointerdown", "keydown", "touchend"]) {
    window.addEventListener(type, retry);
  }
}

export const isSoundOn = () => on;
export const isStarted = () => started;

export function setSoundOn(value: boolean) {
  on = value;
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeSound(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
