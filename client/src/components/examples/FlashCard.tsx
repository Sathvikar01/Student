import FlashCard from '../FlashCard';

export default function FlashCardExample() {
  return (
    <div className="p-6">
      <FlashCard 
        question="What is the time complexity of Bubble Sort in the worst case?"
        answer="O(n²) - When the array is sorted in reverse order, requiring maximum comparisons and swaps"
      />
    </div>
  );
}
