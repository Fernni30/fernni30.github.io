import * as React from 'react';
import Star from './star';

type Props = {
  /** 전체 글 개수 (All 옆에 표시) */
  total: number;
  tags: { name: string; count: number }[];
  /** 지금 선택된 태그. 없으면 All */
  selected: string | null;
  /** null이면 All(필터 해제) */
  onSelect: (tag: string | null) => void;
  onClose: () => void;
};

const chip =
  'rounded-full border-2 px-5 py-2 text-lg transition-colors md:text-xl';

// 전체 화면으로 열리는 태그 목록입니다.
const TagPanel = ({ total, tags, selected, onSelect, onClose }: Props) => {
  const closeRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    // 열려 있는 동안 뒤의 화면이 스크롤되지 않게 하고, Esc로 닫을 수 있게 해요.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const item = (label: string, count: number, name: string | null) => {
    const active = (name ?? null) === selected;

    return (
      <li key={name ?? '__all__'}>
        <button
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(name)}
          className={`${chip} ${active ? 'border-fg bg-fg text-bg' : 'border-fg/30 text-muted-soft hover:border-fg/60 hover:text-fg'}`}
        >
          <span className="tag-underline">
            {label} ({count})
          </span>
        </button>
      </li>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="태그 전체 보기"
      className="fixed inset-0 z-50 overflow-y-auto bg-bg"
    >
      <div className="mx-auto flex max-w-page items-center justify-between p-5 md:px-12 md:py-7">
        <span
          aria-hidden="true"
          className="flex gap-0.5 text-[40px] leading-none"
        >
          F's
          <Star className="text-accent" />
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="태그 닫기"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-surface"
        >
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="mx-auto w-full max-w-3xl px-6 pb-16 pt-[14vh] md:pt-[18vh]">
        <h2 className="mb-10 text-5xl text-accent md:text-[72px]">Tags</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-4">
          {item('All', total, null)}
          {tags.map(({ name, count }) => item(name, count, name))}
        </ul>
      </div>
    </div>
  );
};

export default TagPanel;
