import { Fragment, type ReactNode } from 'react';

interface ArticleBodyProps {
  content: string;
  /** Opens a site section, e.g. "main-store?category=Vibrators" */
  onNavigate: (section: string) => void;
  /** Opens another article by id */
  onOpenArticle: (id: string) => void;
}

// **bold**, *italic* and [text](go:section | article:id | https://...)
const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;

function Inline({ text, onNavigate, onOpenArticle }: { text: string } & Omit<ArticleBodyProps, 'content'>) {
  const parts = text.split(INLINE).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
        }
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, target] = link;
          const className = 'font-medium text-primary underline decoration-primary/30 underline-offset-4 transition hover:decoration-primary';
          if (target.startsWith('go:') || target.startsWith('article:')) {
            return (
              <button
                key={i}
                type="button"
                className={className}
                onClick={() =>
                  target.startsWith('go:') ? onNavigate(target.slice(3)) : onOpenArticle(target.slice(8))
                }
              >
                {label}
              </button>
            );
          }
          return (
            <a key={i} href={target} target="_blank" rel="noopener noreferrer" className={className}>
              {label}
            </a>
          );
        }
        if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Renders the small Markdown subset used by articles. */
export function ArticleBody({ content, onNavigate, onOpenArticle }: ArticleBodyProps) {
  const lines = content.replace(/\r/g, '').split('\n');
  const blocks: ReactNode[] = [];
  const inline = (text: string) => <Inline text={text} onNavigate={onNavigate} onOpenArticle={onOpenArticle} />;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const key = `b${i}`;

    if (line.trim() === '') continue;

    if (line.startsWith('### ')) {
      blocks.push(<h3 key={key} className="mt-8 mb-3 text-xl">{inline(line.slice(4))}</h3>);
    } else if (line.startsWith('## ')) {
      blocks.push(<h2 key={key} className="mt-10 mb-4 text-2xl sm:text-[1.7rem]">{inline(line.slice(3))}</h2>);
    } else if (line.startsWith('# ')) {
      blocks.push(<h2 key={key} className="mt-10 mb-4 text-3xl">{inline(line.slice(2))}</h2>);
    } else if (line.trim() === '---') {
      blocks.push(<hr key={key} className="my-8 border-border" />);
    } else if (line.startsWith('> ')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) quote.push(lines[i++].slice(2));
      i--;
      blocks.push(
        <blockquote key={key} className="my-6 rounded-r-xl border-l-4 border-primary bg-primary/5 px-5 py-4 text-[15px] italic text-muted-foreground">
          {inline(quote.join(' '))}
        </blockquote>
      );
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2));
      i--;
      blocks.push(
        <ul key={key} className="my-5 space-y-2.5 pl-1">
          {items.map((item, n) => (
            <li key={n} className="flex gap-3 leading-relaxed">
              <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{inline(item)}</span>
            </li>
          ))}
        </ul>
      );
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''));
      i--;
      blocks.push(
        <ol key={key} className="my-5 space-y-3 pl-1">
          {items.map((item, n) => (
            <li key={n} className="flex gap-3 leading-relaxed">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {n + 1}
              </span>
              <span>{inline(item)}</span>
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(<p key={key} className="my-4 leading-[1.8]">{inline(line)}</p>);
    }
  }

  return <div className="text-[16.5px] text-foreground/85">{blocks}</div>;
}
