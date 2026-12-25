// 角色素材載入（預覽用）。素材由使用者提供、放在 assets/ 下且不進 git；
// 載入失敗時回傳 null，預覽自動退回佔位畫面，不會整頁掛掉。

const FILES = {
  xiaoke: {
    back: 'assets/xiaoke/cutouts/back_full_trim.png',
    turn: 'assets/xiaoke/cutouts/turn_back_trim.png',
    front: 'assets/xiaoke/cutouts/front_full_trim.png',
    laugh: 'assets/xiaoke/cutouts/expr_laugh_trim.png',
    pout: 'assets/xiaoke/cutouts/expr_pout_trim.png',
    sad: 'assets/xiaoke/cutouts/expr_sad_trim.png',
    surprise: 'assets/xiaoke/cutouts/expr_surprise_trim.png',
    thinkChin: 'assets/xiaoke/cutouts/think_chin_trim.png',
    thinkPen: 'assets/xiaoke/cutouts/think_pen_trim.png',
    closeup: 'assets/xiaoke/closeup.png',
    surrender: 'assets/xiaoke/cutouts/surrender_trim.png',
  },
  system: {
    man: 'assets/system/man_bust.png',
    profile: 'assets/system/f_profile.png',
    reach: 'assets/system/f_reach.png',
  },
  shared: {
    bench: 'assets/shared/bench-sunset.png',
  },
  xiaoyu: {
    closeup: 'assets/xiaoyu/closeup.png',
    action: 'assets/xiaoyu/action.png',
    front: 'assets/xiaoyu/cutouts/front_full_trim.png',
    side: 'assets/xiaoyu/cutouts/side_full_trim.png',
    back: 'assets/xiaoyu/cutouts/back_full_trim.png',
    actionCut: 'assets/xiaoyu/cutouts/action_lid_trim.png',
  },
};

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function loadAssets() {
  const out = {};
  for (const [side, files] of Object.entries(FILES)) {
    out[side] = {};
    await Promise.all(Object.entries(files).map(async ([key, src]) => {
      out[side][key] = await loadImage(src);
    }));
  }
  return out;
}
