// 框架故事单段的通用排版（「故事」页与回顾长廊复用）
// 关卡过场不再走这里，改由 LevelIntro.tsx 单句呈现
import type { FrameSeg } from '../game/types';
import Avatar from '../components/Avatar';
import { GAME_ID, entryName2id } from '../game/data';

/** 框架故事单段展示（过场阅读台 / 故事页复用） */
export function FrameSegView({ seg }: { seg: FrameSeg }) {
  if (seg.kind === 'narration') {
    return <div className="read-seg narration">{seg.text}</div>;
  }
  const speakerName = seg.speaker.replace(/(?:的心声|[’']s thoughts)$/, '');
  const entryId = GAME_ID === 'slr' ? entryName2id(speakerName) : undefined;
  return (
    <div className="read-seg dialogue">
      <span className="read-speaker">
        <Avatar key={seg.speaker} entryId={entryId} name={seg.speaker} color="#8a6a3f" size={52} />
        <span>{seg.speaker}</span>
      </span>
      <span className="bubble" style={{ flex: 1 }}>
        {seg.text}
      </span>
    </div>
  );
}
