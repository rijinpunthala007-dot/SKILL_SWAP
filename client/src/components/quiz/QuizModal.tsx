import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Award, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { quizzesApi } from '../../services/api.service';
import { toast } from 'react-hot-toast';

interface QuizModalProps {
  skillName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function QuizModal({ skillName, isOpen, onClose }: QuizModalProps) {
  const qc = useQueryClient();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    score: number;
    totalQuestions: number;
    pointsAwarded: number;
  } | null>(null);

  const { data: quizData, isLoading, error } = useQuery({
    queryKey: ['quiz', skillName],
    queryFn: () => quizzesApi.getQuiz(skillName),
    enabled: isOpen && !quizFinished,
  });

  const submitMutation = useMutation({
    mutationFn: () => quizzesApi.submitQuiz(skillName, answers),
    onSuccess: (res) => {
      setResult(res.data.data);
      setQuizFinished(true);
      if (res.data.data.passed) {
        toast.success('Quiz passed. Verified badge unlocked.');
        qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      } else {
        toast.error('Score below pass threshold. Review and try again.');
      }
    },
    onError: () => {
      toast.error('Failed to submit quiz.');
    },
  });

  if (!isOpen) return null;

  const quiz = quizData?.data?.data;
  const totalQuestions = quiz?.questions.length ?? 0;

  const handleSelectAnswer = (choiceIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = choiceIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmit = () => {
    if (answers.length < totalQuestions || answers.some((a) => a === undefined)) {
      toast.error('Please answer all questions before submitting');
      return;
    }
    submitMutation.mutate();
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setAnswers([]);
    setQuizFinished(false);
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-500/45 backdrop-blur-sm">
      <div className="glass-card rounded-2xl w-[92vw] max-w-lg p-4 sm:p-6 relative flex flex-col max-h-[90dvh] shadow-dropdown border-neutral-75">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-75">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#16302B]" />
            <h3 className="font-heading font-semibold text-neutral-500 text-lg">
              {skillName} Skill Quiz
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz modal"
            className="text-neutral-200 hover:text-neutral-400 transition-colors duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[#16302B] animate-spin mb-3" />
              <p className="text-neutral-300 text-sm">Loading quiz questions...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <XCircle className="w-10 h-10 text-error-300 mx-auto mb-3" />
              <p className="text-neutral-300 text-sm">Failed to load quiz</p>
            </div>
          ) : quizFinished && result ? (
            <div className="text-center py-4 space-y-4">
              {result.passed ? (
                <div className="space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-success-300 mx-auto" />
                  <h4 className="font-heading text-xl font-bold text-neutral-500">Quiz passed</h4>
                  <p className="text-neutral-300 text-sm">
                    You scored{' '}
                    <strong className="font-mono tabular-nums text-neutral-500">
                      {result.score}
                    </strong>{' '}
                    out of{' '}
                    <span className="font-mono tabular-nums">{result.totalQuestions}</span>.
                  </p>
                  <p className="font-mono tabular-nums text-success-400 font-medium text-sm">
                    +{result.pointsAwarded} XP awarded · Verified badge added
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <XCircle className="w-12 h-12 text-error-300 mx-auto" />
                  <h4 className="font-heading text-xl font-bold text-neutral-500">
                    Quiz not passed
                  </h4>
                  <p className="text-neutral-300 text-sm">
                    You scored{' '}
                    <strong className="font-mono tabular-nums text-neutral-500">
                      {result.score}
                    </strong>{' '}
                    out of{' '}
                    <span className="font-mono tabular-nums">{result.totalQuestions}</span>. You
                    need <span className="font-mono tabular-nums">{quiz?.passThreshold}</span>{' '}
                    correct answers to pass.
                  </p>
                  <button type="button" onClick={handleReset} className="btn-secondary text-sm mt-2">
                    Try again
                  </button>
                </div>
              )}
            </div>
          ) : quiz ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-neutral-200 mb-2 font-medium font-mono tabular-nums">
                  <span>
                    Question {currentIdx + 1} of {totalQuestions}
                  </span>
                  <span>{Math.round((currentIdx / totalQuestions) * 100)}% complete</span>
                </div>
                <div className="w-full bg-neutral-50 border border-neutral-75 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#16302B] h-full rounded-full transition-all duration-150"
                    style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>

              <div className="py-2">
                <h4 className="text-neutral-500 font-semibold text-base leading-relaxed">
                  {quiz.questions[currentIdx]?.questionText}
                </h4>
              </div>

              <div className="space-y-2.5">
                {quiz.questions[currentIdx]?.choices.map((choice: string, idx: number) => {
                  const isSelected = answers[currentIdx] === idx;
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#EBF2EF] border-[#16302B] text-neutral-500 font-semibold ring-1 ring-[#16302B]/20'
                          : 'bg-white border-neutral-75 text-neutral-300 hover:bg-neutral-50 hover:border-neutral-100 hover:text-neutral-400'
                      }`}
                    >
                      <span
                        className={`inline-block w-6 h-6 rounded-full border text-center leading-5 mr-3 text-xs font-mono font-semibold ${
                          isSelected
                            ? 'bg-[#16302B] border-[#16302B] text-white'
                            : 'bg-neutral-50 border-neutral-75 text-neutral-400'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        {!quizFinished && quiz && (
          <div className="flex items-center justify-between pt-4 border-t border-neutral-75 mt-auto">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentIdx === 0}
              className="btn-secondary px-4 py-2 flex items-center gap-1 text-xs disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            {currentIdx === totalQuestions - 1 ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                className="btn-primary px-5 py-2 text-xs flex items-center gap-1.5"
              >
                {submitMutation.isPending ? 'Submitting...' : 'Submit quiz'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                disabled={answers[currentIdx] === undefined}
                className="btn-secondary px-4 py-2 flex items-center gap-1 text-xs disabled:opacity-50"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {quizFinished && (
          <div className="flex justify-end pt-4 border-t border-neutral-75 mt-auto">
            <button type="button" onClick={onClose} className="btn-primary px-5 py-2 text-xs">
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
