import ArchFlow, { type ArchColumn, type ArchLink } from './ArchFlow';

const columns: ArchColumn[] = [
  { head: 'At the branch', nodes: [
    { b: 'Sensors', s: 'Wired inputs from the branch' },
    { b: 'ESP32 panel', s: 'FreeRTOS. Decision logic runs apart from the network task', kind: 'core' },
    { b: 'Keypad', s: 'Serial link to the panel' },
    { b: 'Local alarm', s: 'Sounders and outputs', kind: 'out' },
  ], note: 'The alarm path stays inside the branch. No network call sits in it.' },
  { head: 'In the cloud', nodes: [
    { b: 'MQTT broker', s: 'Status on every event and on a heartbeat' },
    { b: 'Node.js backend', s: 'Ingest, notifications and scoped access, on AWS', kind: 'core' },
    { b: 'MongoDB', s: 'Devices, alerts, reports, users and roles' },
  ] },
  { head: 'On screen', nodes: [
    { b: 'Nuxt dashboard', s: 'Vue PWA on Cloudflare', kind: 'core' },
    { b: 'Hubs and security staff', s: 'Each hub sees only its own devices' },
  ] },
];
const links: ArchLink[] = [
  { label: 'Ethernet first, Wi-Fi fallback', sub: 'MQTT' },
  { label: 'Live updates, scoped', sub: 'HTTPS' },
];

export default function ArchDiagram() {
  return <ArchFlow label="Architecture: branch panel, cloud services and dashboard" columns={columns} links={links} foot="Commands from the dashboard travel the same path in reverse to a single panel." />;
}
