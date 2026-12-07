import { memo } from "react";
import styles from "../screen.module.css";
import { DAMPING_RANGE, MAX_PAGES } from "../web/model";
import { FLOW_CONTROL, MIN_PAGES } from "../state/controls";
import type { Rates } from "../state/schema";
import { VIEWS, type ViewId } from "../raft/views";
import { Chip, Note, OnOff, Panel, Pick, Reset, Section, Slider } from "../ui/controls";
import { floorAt, floorPosition, GROUP_COUNT_OPTIONS } from "./network-rules";

type Props = {
  view: ViewId;
  onView: (view: ViewId) => void;
  rates: Rates;
  onRates: (change: Partial<Rates>) => void;
  damping: number;
  onDamping: (damping: number) => void;
  population: number;
  onPopulation: (count: number) => void;
  groups: number;
  onGroups: (count: number) => void;
  diversity: number;
  onDiversity: (diversity: number) => void;
  onReshuffle: () => void;
  /** 흐름 버블: whether the portions of rank travelling along the links are drawn, and how small a one still is. */
  flow: boolean;
  onFlow: (on: boolean) => void;
  portions: number;
  onPortions: (value: number) => void;
};

/** 네트워크: the view, the flow bubbles and the number of pages open; the web's motion and its groups folded. */
export const NetworkPanel = memo(function NetworkPanel({ view, onView, rates, onRates, damping, onDamping, population, onPopulation, groups, onGroups, diversity, onDiversity, onReshuffle, flow, onFlow, portions, onPortions }: Props) {
  return (
    <Panel id="network" label="네트워크">
      <Note>크기가 곧 PageRank · 화면에 획을 그으면 그 길을 따라 새 버블이 놓입니다</Note>
      <div className={styles.views} role="group" aria-label="보기">
        {VIEWS.map((option) => (
          <Chip key={option.id} pressed={view === option.id} onClick={() => onView(option.id)}>
            {option.label}
          </Chip>
        ))}
      </div>
      <Note>흐름 버블 (링크를 따라 오가는 작은 버블)</Note>
      <OnOff label="흐름 버블" value={flow} onChange={onFlow} />
      {flow && <Slider label={FLOW_CONTROL.label} output={portions.toFixed(2)} ariaLabel={FLOW_CONTROL.label} min={FLOW_CONTROL.min} max={FLOW_CONTROL.max} step={FLOW_CONTROL.step} value={portions} onChange={onPortions} />}
      <Slider label="페이지 수" output={population} ariaLabel="페이지 수; 바꾸면 웹이 처음부터 다시 시작됩니다" min={MIN_PAGES} max={MAX_PAGES} step={10} value={population} onChange={onPopulation} />
      <Section id="network/web" title="웹의 움직임">
        <Slider label="순위 쏠림" ariaLabel="관심이 순위 높은 페이지로 쏠리는 정도" min={0} max={1} step={0.01} value={floorPosition(rates.floor)} onChange={(position) => onRates({ floor: floorAt(position) })} />
        <Slider label="링크를 따를 확률 d" output={damping.toFixed(2)} ariaLabel="링크를 따라갈 확률 d" min={DAMPING_RANGE[0]} max={DAMPING_RANGE[1]} step={0.01} value={damping} onChange={onDamping} />
      </Section>
      <Section id="network/groups" title="그룹" value={groups}>
        <Pick label="서로 링크되지 않는 그룹 수" note="서로 링크되지 않는 버블 무리 (바꾸면 처음부터)" options={GROUP_COUNT_OPTIONS} value={groups} onChange={onGroups} />
        {groups > 1 && (
          <>
            <Slider label="그룹 다양성" output={diversity.toFixed(2)} ariaLabel="그룹마다 크기와 성격이 다른 정도; 바꾸면 처음부터" min={0} max={1} step={0.05} value={diversity} onChange={onDiversity} />
            <Reset onClick={onReshuffle}>다시 섞기</Reset>
          </>
        )}
      </Section>
    </Panel>
  );
});
