'use client';
import { setLane, useLane } from '@/lib/lane';

export default function LaneSwitch() {
  const lane = useLane();
  const choose = (value: 'iot' | 'ai') => {
    const url = new URL(location.href);
    url.searchParams.set('lane', value);
    history.replaceState(history.state, '', url);
    setLane(value);
  };
  return (
    <div className="lane-switch" role="group" aria-label="Choose portfolio focus">
      <button type="button" data-lane-option="iot" aria-pressed={lane === 'iot'} onClick={() => choose('iot')}>IoT & embedded</button>
      <button type="button" data-lane-option="ai" aria-pressed={lane === 'ai'} onClick={() => choose('ai')}>Applied AI</button>
    </div>
  );
}
