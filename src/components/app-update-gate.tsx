"use client";

import { askAppUpdate, MIN_APP_VERSION, useIsApp, useVersion, versionBelow } from "@/lib/extension";

/**
 * 최소 버전보다 낮은 앱이면 화면 전체를 덮고 업데이트만 하게 한다.
 * 앱 안의 필수 업데이트 화면은 0.8.0부터 있어서, 그 전 앱(0.7.x)은 이 화면으로 막는다. 웹은 배포하면 바로 바뀐다.
 * 업데이트 버튼은 앱에 dangcheomgak:update를 보내고, 앱이 새 설치 파일을 받아 설치 화면을 연다.
 */
export function AppUpdateGate() {
  const isApp = useIsApp();
  const version = useVersion();
  if (!isApp || version === "" || !versionBelow(version, MIN_APP_VERSION)) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="app-update-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-ground px-8 text-center"
    >
      <h2 id="app-update-title" className="text-xl font-bold">
        업데이트가 필요해요
      </h2>
      <p className="text-sub">
        지금 앱({version})으로는 응모가 제대로 되지 않을 수 있어요.
        <br />
        새 버전으로 업데이트해 주세요.
      </p>
      <button type="button" className="btn mt-3 w-full max-w-xs" onClick={askAppUpdate}>
        업데이트
      </button>
      <p className="mt-2 text-sm text-sub">
        설치 화면에서 ‘출처를 알 수 없는 앱’ 허용을 물으면 허용해 주세요.
      </p>
    </div>
  );
}
