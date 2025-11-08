import TopicCard from '../TopicCard';

export default function TopicCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <TopicCard 
        title="Bubble Sort"
        description="Learn how to sort arrays by repeatedly swapping adjacent elements"
        difficulty="Beginner"
        duration="15 min"
        progress={75}
        onClick={() => console.log('Bubble Sort clicked')}
      />
      <TopicCard 
        title="Binary Search"
        description="Efficiently find elements in sorted arrays using divide and conquer"
        difficulty="Beginner"
        duration="20 min"
        progress={30}
        onClick={() => console.log('Binary Search clicked')}
      />
      <TopicCard 
        title="Quick Sort"
        description="Master the divide-and-conquer sorting algorithm with partitioning"
        difficulty="Intermediate"
        duration="30 min"
        onClick={() => console.log('Quick Sort clicked')}
      />
      <TopicCard 
        title="Red-Black Trees"
        description="Understand self-balancing binary search trees and their operations"
        difficulty="Advanced"
        duration="45 min"
        onClick={() => console.log('Red-Black Trees clicked')}
      />
    </div>
  );
}
