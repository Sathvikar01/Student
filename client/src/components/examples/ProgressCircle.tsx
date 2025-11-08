import ProgressCircle from '../ProgressCircle';

export default function ProgressCircleExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      <ProgressCircle score={85} label="Overall Progress" description="Excellent work!" />
      <ProgressCircle score={65} label="Current Topic" description="Keep going!" />
      <ProgressCircle score={45} label="Practice Needed" description="Review recommended" />
    </div>
  );
}
