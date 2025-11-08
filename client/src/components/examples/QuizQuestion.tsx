import QuizQuestion from '../QuizQuestion';

export default function QuizQuestionExample() {
  return (
    <div className="p-6">
      <QuizQuestion 
        question="What is the worst-case time complexity of Bubble Sort?"
        options={[
          "O(n)",
          "O(n log n)",
          "O(n²)",
          "O(2ⁿ)"
        ]}
        currentQuestion={3}
        totalQuestions={5}
        onAnswer={(answer) => console.log('Answer:', answer)}
        onSkip={() => console.log('Skipped')}
      />
    </div>
  );
}
