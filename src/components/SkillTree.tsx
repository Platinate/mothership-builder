import { useEffect, useRef, useState } from 'react';
import {
  getSkillNodeState,
  SKILLS,
  SKILL_TREE_ROWS,
  type SkillDefinition,
} from '../data/mothership';
import type { CharacterClassId } from '../types/character';

interface ConnectorPath {
  key: string;
  d: string;
  state: 'active' | 'unlocked' | 'locked';
}

interface SkillTreeProps {
  characterClass: CharacterClassId | '';
  selectedSkills: string[];
  onToggleSkill: (skillId: string) => void;
}

const CELL_MAP = new Map<string, SkillDefinition>(
  SKILLS.map((skill) => [`${skill.row}-${skill.col}`, skill]),
);

const GRID_CELLS: Array<{ key: string; skill: SkillDefinition | undefined }> = [];
for (let r = 0; r < SKILL_TREE_ROWS; r++) {
  for (let c = 0; c < 3; c++) {
    GRID_CELLS.push({
      key: `${r}-${c}`,
      skill: CELL_MAP.get(`${r}-${c}`),
    });
  }
}

export function SkillTree({
  characterClass,
  selectedSkills,
  onToggleSkill,
}: SkillTreeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [paths, setPaths] = useState<ConnectorPath[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const computeConnectors = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nextPaths: ConnectorPath[] = [];

      for (const skill of SKILLS) {
        if (skill.to.length === 0) continue;
        const fromNode = container.querySelector<HTMLElement>(
          `[data-skill-id="${skill.id}"] .skill-circle`,
        );
        if (!fromNode) continue;

        const fRect = fromNode.getBoundingClientRect();
        const x1 = fRect.left - rect.left + fRect.width / 2;
        const y1 = fRect.top - rect.top + fRect.height / 2;

        skill.to.forEach((targetId, idx) => {
          const toNode = container.querySelector<HTMLElement>(
            `[data-skill-id="${targetId}"] .skill-circle`,
          );
          if (!toNode) return;

          const tRect = toNode.getBoundingClientRect();
          const x2 = tRect.left - rect.left + tRect.width / 2;
          const y2 = tRect.top - rect.top + tRect.height / 2;

          const midX = x2 - 12 - idx * 4;
          const d =
            Math.abs(y1 - y2) < 2
              ? `M ${x1} ${y1} L ${x2} ${y2}`
              : `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;

          const fromSelected = selectedSkills.includes(skill.id);
          const toSelected = selectedSkills.includes(targetId);
          const state: ConnectorPath['state'] =
            fromSelected && toSelected
              ? 'active'
              : fromSelected
                ? 'unlocked'
                : 'locked';

          nextPaths.push({
            key: `${skill.id}->${targetId}`,
            d,
            state,
          });
        });
      }

      setSvgSize({ width: rect.width, height: rect.height });
      setPaths(nextPaths);
    };

    computeConnectors();

    const observer = new ResizeObserver(() => {
      computeConnectors();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [selectedSkills]);

  return (
    <div id="skill-tree-container" ref={containerRef} className="relative">
      <svg
        id="skill-connectors"
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={svgSize.width > 0 ? `0 0 ${svgSize.width} ${svgSize.height}` : undefined}
        aria-hidden="true"
      >
        {paths.map((path) => (
          <path
            key={path.key}
            d={path.d}
            fill="none"
            stroke={
              path.state === 'active'
                ? '#33FF33'
                : path.state === 'unlocked'
                  ? '#00A810'
                  : '#005303'
            }
            strokeWidth={path.state === 'active' ? '1.5' : '1.25'}
          />
        ))}
      </svg>

      <div
        id="skill-tree-grid"
        className="relative z-10 grid grid-cols-3 gap-x-gutter-sm gap-y-gutter-xs"
      >
        {GRID_CELLS.map(({ key, skill }) => {
          if (!skill) {
            return <div key={key} className="h-6" />;
          }

          const nodeState = getSkillNodeState(
            skill.id,
            characterClass,
            selectedSkills,
          );

          return (
            <label
              key={skill.id}
              data-skill-id={skill.id}
              aria-disabled={nodeState.isDisabled}
              title={nodeState.reason}
              className={`skill-node flex items-center gap-gutter-xs select-none py-gutter-xs group ${
                nodeState.isDefault
                  ? 'cursor-default'
                  : nodeState.isDisabled
                    ? 'cursor-not-allowed opacity-40'
                    : 'cursor-pointer'
              }`}
            >
              <input
                type="checkbox"
                name={`skill_${skill.id}`}
                checked={nodeState.isSelected}
                disabled={nodeState.isDisabled}
                onChange={() => onToggleSkill(skill.id)}
                className="sr-only"
              />
              <span
                className={`skill-circle w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors duration-state-change ${
                  nodeState.isSelected
                    ? 'bg-primary border-primary'
                    : !nodeState.isDisabled
                      ? 'bg-surface-container-lowest border-outline group-hover:border-primary'
                      : 'bg-surface-container-lowest border-outline-variant'
                }`}
              />
              <span
                className={`skill-label font-label text-label-sm leading-tight ${
                  nodeState.isSelected
                    ? 'text-primary'
                    : !nodeState.isDisabled
                      ? 'text-on-surface group-hover:text-primary'
                      : 'text-on-surface-variant'
                }`}
              >
                {skill.label}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
