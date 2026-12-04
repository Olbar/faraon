export const PIKABU_SDK_URL = "https://games.pikabu.ru/sdk/sdk.js";
export const AD_REWARD_LIVES = 1;

const INIT_TIMEOUT_MS = 7000;
const SHOW_TIMEOUT_MS = 120000;

let scriptPromise = null;

function withTimeout(promise, timeoutMs, code) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(code));
    }, timeoutMs);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export function loadPikabuSdk(options = {}) {
  const {
    windowRef = globalThis,
    documentRef = globalThis.document,
    timeoutMs = INIT_TIMEOUT_MS,
    scriptUrl = PIKABU_SDK_URL,
  } = options;

  if (windowRef?.PkbSDK) return Promise.resolve(windowRef.PkbSDK);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = documentRef.createElement("script");
    let settled = false;
    let timer = 0;

    const cleanup = () => {
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
    };
    const fail = (error) => {
      if (settled) return;
      settled = true;
      cleanup();
      scriptPromise = null;
      reject(error);
    };

    timer = setTimeout(() => fail(new Error("SDK_TIMEOUT")), timeoutMs);
    script.async = true;
    script.src = scriptUrl;
    script.dataset.pikabuSdk = "true";
    script.onload = () => {
      if (settled) return;
      if (!windowRef?.PkbSDK) {
        fail(new Error("SDK_NOT_AVAILABLE"));
        return;
      }
      settled = true;
      cleanup();
      resolve(windowRef.PkbSDK);
    };
    script.onerror = () => fail(new Error("SDK_SCRIPT_ERROR"));
    documentRef.head.append(script);
  });

  return scriptPromise;
}

export async function initPikabuSdk(options = {}) {
  const {
    timeoutMs = INIT_TIMEOUT_MS,
    windowRef = globalThis,
    documentRef = globalThis.document,
    scriptUrl = PIKABU_SDK_URL,
  } = options;
  const PkbSDK = await loadPikabuSdk({
    windowRef,
    documentRef,
    timeoutMs,
    scriptUrl,
  });
  const sdk = await withTimeout(
    PkbSDK.init(),
    timeoutMs,
    "SDK_INIT_TIMEOUT",
  );
  if (!sdk) throw new Error("SDK_INIT_EMPTY");
  return sdk;
}

export async function requestRewardedReward(sdk, options = {}) {
  const { timeoutMs = SHOW_TIMEOUT_MS } = options;
  const rewarded = sdk?.ads?.rewarded;
  if (!rewarded || rewarded.isSupported === false) {
    return { reward: false, rendered: false, reason: "NOT_SUPPORTED" };
  }

  let canShow = false;
  try {
    canShow = await rewarded.canShow();
  } catch {
    return { reward: false, rendered: false, reason: "CAN_SHOW_ERROR" };
  }
  if (!canShow) {
    return { reward: false, rendered: false, reason: "UNAVAILABLE" };
  }

  let result;
  try {
    result = await withTimeout(rewarded.show(), timeoutMs, "SHOW_TIMEOUT");
  } catch {
    return { reward: false, rendered: false, reason: "SHOW_ERROR" };
  }

  const rendered = Boolean(result?.rendered);
  const reward = Boolean(rendered && result?.reward);
  return {
    reward,
    rendered,
    reason: reward ? null : result?.reason ?? "NO_REWARD",
  };
}
