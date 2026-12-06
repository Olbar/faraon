import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AD_REWARD_LIVES,
  loadPikabuSdk,
  requestRewardedReward,
} from "../src/ads.js";
import { APP_TEXT } from "../src/texts.js";

describe("реклама Pikabu Games за жизни", () => {
  it("выдаёт ровно одну жизнь за успешный просмотр", async () => {
    let shows = 0;
    const sdk = {
      ads: {
        rewarded: {
          isSupported: true,
          canShow: async () => true,
          show: async () => {
            shows += 1;
            return { rendered: true, reward: true };
          },
        },
      },
    };
    const result = await requestRewardedReward(sdk);
    assert.equal(result.reward, true);
    assert.equal(result.rendered, true);
    assert.equal(shows, 1);
    assert.equal(AD_REWARD_LIVES, 1);
  });

  it("не начисляет награду, если ролик закрыли раньше времени", async () => {
    const sdk = {
      ads: {
        rewarded: {
          isSupported: true,
          canShow: async () => true,
          show: async () => ({ rendered: true, reward: false }),
        },
      },
    };
    const result = await requestRewardedReward(sdk);
    assert.equal(result.reward, false);
    assert.equal(result.reason, "NO_REWARD");
  });

  it("не вызывает показ, если реклама сейчас недоступна", async () => {
    let shows = 0;
    const sdk = {
      ads: {
        rewarded: {
          isSupported: true,
          canShow: async () => false,
          show: async () => {
            shows += 1;
            return { rendered: true, reward: true };
          },
        },
      },
    };
    const result = await requestRewardedReward(sdk);
    assert.equal(result.reward, false);
    assert.equal(result.reason, "UNAVAILABLE");
    assert.equal(shows, 0);
  });

  it("устойчиво переживает ошибку рекламного SDK", async () => {
    const sdk = {
      ads: {
        rewarded: {
          isSupported: true,
          canShow: async () => true,
          show: async () => {
            throw new Error("ad failed");
          },
        },
      },
    };
    const result = await requestRewardedReward(sdk);
    assert.equal(result.reward, false);
    assert.equal(result.reason, "SHOW_ERROR");
  });

  it("берёт уже загруженный SDK без повторной загрузки", async () => {
    const PkbSDK = { init: async () => ({}) };
    const sdk = await loadPikabuSdk({ windowRef: { PkbSDK } });
    assert.equal(sdk, PkbSDK);
  });

  it("не упоминает площадку в текстах кнопки восстановления", () => {
    const labels = [
      APP_TEXT.adButton(),
      APP_TEXT.adButtonGain(),
      APP_TEXT.adButtonAria(),
      APP_TEXT.adButtonTitle(),
      APP_TEXT.adLoading(),
      APP_TEXT.adFull(),
      APP_TEXT.adUnavailable(),
      APP_TEXT.adUnavailableTitle(),
      APP_TEXT.adReward(1),
      APP_TEXT.adNoReward(),
      APP_TEXT.adError(),
      APP_TEXT.adStarted(),
    ].join(" ");
    assert.match(labels, /Восстановить жизни/);
    assert.doesNotMatch(labels, /Пикаб/i);
  });
});
