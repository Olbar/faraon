import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AD_REWARD_LIVES,
  loadPikabuSdk,
  requestRewardedReward,
} from "../src/ads.js";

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
});
