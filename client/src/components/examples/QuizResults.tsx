import QuizResults from '../QuizResults';

export default function QuizResultsExample() {
  return (
    <div className="p-6">
      <QuizResults 
        score={4}
        totalQuestions={5}
        timeSpent="3:45"
        correctAnswers={4}
        onContinue={() => console.log('Continue clicked')}
        onRetry={() => console.log('Retry clicked')}
      />
    </div>
  );
}
