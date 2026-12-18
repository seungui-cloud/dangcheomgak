// 제출한 뒤 이벤트 페이지 아래에 나타나, 접수됐는지 사용자에게 확인받는다.
(() => {
  if (document.getElementById("dangcheomgak-result")) return;
  const host = document.createElement("div");
  host.id = "dangcheomgak-result";
  host.style.cssText = "position:fixed;inset:auto 0 0 0;z-index:2147483647";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      div { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center; padding:16px; background:#1c2140; color:#fff; font:600 16px/1.4 -apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif; word-break:keep-all; }
      button { min-height:44px; padding:0 18px; border:1px solid #fff; border-radius:8px; background:none; color:#fff; font:inherit; cursor:pointer; }
      button.yes { background:#ffe08a; border-color:#ffe08a; color:#1c2140; }
      button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
    </style>
    <div role="dialog" aria-label="당첨각 응모 확인">
      <span class="text"></span>
      <button class="yes" type="button"></button>
      <button class="no" type="button"></button>
    </div>`;
  // 채우고 멈추기: 당첨각은 아는 칸만 채웠고, 남은 칸과 제출은 사용자가 한다.
  const manual = globalThis.dangcheomgakManual === true;
  root.querySelector(".text").textContent = manual
    ? "아는 칸을 채웠어요. 로그인·사진 첨부 등 남은 칸을 채우고 직접 제출한 뒤 알려 주세요."
    : "당첨각이 응모를 제출했어요. 접수됐다는 안내가 보였나요?";
  root.querySelector(".yes").textContent = manual ? "제출했어요" : "네, 접수됐어요";
  root.querySelector(".no").textContent = manual ? "그만할게요" : "아니요";
  // 직접 제출할 버튼이 안내 막대에 가리지 않게 페이지 끝에 여백을 둔다.
  const spacer = document.createElement("div");
  spacer.style.height = "180px";
  if (manual) document.body.append(spacer);
  const answer = (accepted) => {
    spacer.remove();
    chrome.runtime.sendMessage({ type: "apply-result", accepted });
    host.remove();
  };
  root.querySelector(".yes").onclick = () => answer(true);
  root.querySelector(".no").onclick = () => answer(false);
  document.documentElement.append(host);
})();
