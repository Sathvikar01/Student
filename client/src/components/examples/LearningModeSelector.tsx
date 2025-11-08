import LearningModeSelector from '../LearningModeSelector';

export default function LearningModeSelectorExample() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <LearningModeSelector onSelectMode={(mode) => console.log('Mode selected:', mode)} />
    </div>
  );
}
