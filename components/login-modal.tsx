"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import LoginCard from "@/components/login-card";
import { CloseIcon } from "@/components/ui/icons";

type Props = {
  open: boolean;
  onClose: () => void;
  callbackUrl: string;
};

/**
 * 首页点击文章 / 随笔卡片的登录提示弹窗。
 * - 遮罩点击、Esc 可关闭
 * - 打开时锁定页面滚动
 * - 通过 Portal 挂载到 body，避免父级 transform 影响 fixed 定位
 */
export default function LoginModal({ open, onClose, callbackUrl }: Props) {
  const [mounted, setMounted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="modal-backdrop fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-card-title"
        className="modal-card relative my-auto w-full max-w-md"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="关闭登录提示"
          className="absolute -right-1 -top-1 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-night-900/90 text-ice-100/70 shadow-lg backdrop-blur transition-colors hover:text-white"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
        <LoginCard
          compact
          callbackUrl={callbackUrl}
          title="该内容需要 GitHub 账号登录后才可查看"
          message="登录后即可阅读文章与随笔，并参与留言板互动。整个站点只支持 GitHub 一键登录。"
        />
      </div>
    </div>,
    document.body,
  );
}
