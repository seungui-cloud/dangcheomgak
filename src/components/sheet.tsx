"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * 사이트 공통 아래쪽 카드(앱의 Sheet.kt와 같은 모양). 브라우저 기본 alert/confirm 대신 쓴다.
 * 폰에서는 화면 아래에서 올라오고, 넓은 화면에서는 가운데 뜬다. 바깥을 누르거나 뒤로 가기로 닫힌다.
 * closeOnOutsideTap=false면 바깥을 눌러도 닫히지 않는다(업데이트 안내처럼 실수로 지나치면 안 되는 카드). 뒤로 가기로는 닫힌다.
 */
export function Sheet({
  open,
  onClose,
  icon,
  title,
  children,
  closeOnOutsideTap = true,
}: {
  open: boolean;
  onClose: () => void;
  icon?: string;
  title: string;
  children: ReactNode;
  closeOnOutsideTap?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // 카드 바깥(어두운 부분)을 누르면 닫는다.
        if (closeOnOutsideTap && event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="sheet m-0 mt-auto w-full max-w-none rounded-t-3xl bg-card p-0 text-ink backdrop:bg-black/45 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pt-5">
        <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line sm:hidden" />
        {icon && (
          <div aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-ground text-[28px]">
            {icon}
          </div>
        )}
        <h2 className="mt-3 text-center text-xl font-extrabold">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
