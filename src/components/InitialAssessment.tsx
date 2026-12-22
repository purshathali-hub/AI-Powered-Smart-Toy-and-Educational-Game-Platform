import React, { useMemo, useState } from 'react';
import { Brain, CheckCircle2, ChevronRight, RotateCcw, Sparkles, Target } from 'lucide-react';
import { ChildProfile, LearningSubject } from '../types/toy';
import { getLearnerData, recordLearningActivity, saveLearnerData } from '../utils/learnerData';

interface InitialAssessmentProps {
  userId: string;
  profile: ChildProfile;
  onComplete: () => void;
}

interface AssessmentQuestion {
  id: string;
  subject: LearningSubject;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

const questionBank: AssessmentQuestion[] = [
  { id: 'm1', subject: 'math', question: 'What is 8 + 7?', options: ['13', '14', '15', '16'], answer: 2, explanation: '8 + 7 = 15.' },
  { id: 'm2', subject: 'math', question: 'Which number is greater?', options: ['24', '42', '34', '14'], answer: 1, explanation: '42 is greater than the other choices.' },
  { id: 's1', subject: 'science', question: 'Which one is a source of light?', options: ['The Sun', 'A stone', 'A book', 'A spoon'], answer: 0, explanation: 'The Sun produces light.' },
  { id: 's2', subject: 'science', question: 'What do plants need to make food?', options: ['Only sand', 'Sunlight', 'Only rocks', 'Darkness'], answer: 1, explanation: 'Plants use sunlight as part of photosynthesis.' },
  { id: 'l1', subject: 'logic', question: 'What comes next: 2, 4, 6, 8, ?', options: ['9', '10', '11', '12'], answer: 1, explanation: 'The pattern increases by 2.' },
  { id: 'l2', subject: 'logic', question: 'Which is different from the others?', options: ['Triangle', 'Square', 'Circle', 'Rectangle'], answer: 2, explanation: 'A circle has no straight sides.' },
  { id: 'v1', subject: 'vocabulary', question: 'Which word means the opposite of “fast”?', options: ['Quick', 'Slow', 'Rapid', 'Swift'], answer: 1, explanation: 'Slow is the opposite of fast.' },
  { id: 'v2', subject: 'vocabulary', question: 'Choose the word that completes: “The sky is ___.”', options: ['blue', 'run', 'jump', 'eat'], answer: 0, explanation: 'Blue correctly describes the sky.' },
  { id: 'c1', subject: 'coding', question: 'Which symbol is commonly used to start a comment in Python?', options: ['#', '$', '@', '&'], answer: 0, explanation: 'Python uses # for single-line comments.' },
  { id: 'c2', subject: 'coding', question: 'What does a loop help a program do?', options: ['Repeat instructions', 'Turn off the computer', 'Delete all code', 'Change the keyboard'], answer: 0, explanation: 'Loops repeat a set of instructions.' }
];

const subjectLabels: Record<LearningSubject, string> = {
  math: 'Math', science: 'Science', logic: 'Logic', vocabulary: 'Vocabulary', coding: 'Coding', general: 'General'
};

export const InitialAssessment: React.FC<InitialAssessmentProps> = ({ userId, profile, onComplete }) => {
  const questions = useMemo(() => questionBank, []);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const question = questions[current];
  const progress = ((current + (finished ? 1 : 0)) / questions.length) * 100;

  const choose = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
  };

  const next = () => {
    if (selected === null) return;
    const nextAnswers = [...answers, selected];
    setAnswers(nextAnswers);
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      finish(nextAnswers);
    }
  };

  const finish = (finalAnswers: number[]) => {
    setSaving(true);
    const existing = getLearnerData(userId);
    const assessmentActivities = questions.map((item, index) => {
      const correct = finalAnswers[index] === item.answer;
      return recordLearningActivity(userId, {
        subject: item.subject,
        activityType: 'quiz',
        title: `Initial Assessment · ${subjectLabels[item.subject]}`,
        score: correct ? 100 : 0,
        correct,
        attempts: 1,
        responseTimeSec: 0,
        hintsUsed: 0,
        difficulty: 'beginner',
        xpEarned: 0,
        starsEarned: 0
      });
    });
    const refreshed = getLearnerData(userId);
    saveLearnerData(userId, {
      ...refreshed,
      assessment: {
        completed: true,
        completedAt: new Date().toISOString(),
        score: Math.round((finalAnswers.filter((answer, index) => answer === questions[index].answer).length / questions.length) * 100),
        questionCount: questions.length,
        ageAtAssessment: profile.age,
        subjectScores: questions.reduce((acc, item, index) => {
          const key = item.subject;
          if (!acc[key]) acc[key] = { correct: 0, total: 0 };
          acc[key].total += 1;
          if (finalAnswers[index] === item.answer) acc[key].correct += 1;
          return acc;
        }, {} as Record<string, { correct: number; total: number }>)
      }
    });
    void assessmentActivities;
    setFinished(true);
    setSaving(false);
  };

  const restart = () => {
    setCurrent(0);
    setAnswers([]);
    setSelected(null);
    setFinished(false);
  };

  if (finished) {
    const score = Math.round((answers.filter((answer, index) => answer === questions[index].answer).length / questions.length) * 100);
    return (
      <div className="h-full overflow-y-auto pr-1 pb-6">
        <div className="bg-white rounded-3xl border-2 border-indigo-950 shadow-[5px_5px_0px_0px_#1e1b4b] p-7 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-300 border-2 border-indigo-950 flex items-center justify-center shadow-[3px_3px_0px_0px_#1e1b4b]">
            <CheckCircle2 className="w-10 h-10 text-indigo-950" />
          </div>
          <h2 className="mt-5 text-3xl font-black text-indigo-950">Assessment Complete!</h2>
          <p className="mt-2 text-sm font-bold text-indigo-500">Your result will help Curiosity Kingdom choose suitable learning activities.</p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-indigo-950 text-white p-4"><p className="text-[10px] font-black uppercase text-indigo-200">Assessment Score</p><p className="text-3xl font-black mt-1">{score}%</p></div>
            <div className="rounded-2xl bg-sky-100 border-2 border-indigo-200 p-4"><p className="text-[10px] font-black uppercase text-indigo-500">Learner</p><p className="text-xl font-black text-indigo-950 mt-2">{profile.name}</p></div>
          </div>
          <div className="mt-6 text-left max-w-md mx-auto space-y-2">
            {(['math', 'science', 'logic', 'vocabulary', 'coding'] as LearningSubject[]).map(subject => {
              const indexes = questions.map((q, i) => q.subject === subject ? i : -1).filter(i => i >= 0);
              const subjectScore = Math.round(indexes.filter(i => answers[i] === questions[i].answer).length / indexes.length * 100);
              return <div key={subject} className="flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-3"><span className="text-xs font-black text-indigo-950">{subjectLabels[subject]}</span><span className="text-xs font-black text-indigo-600">{subjectScore}% observed</span></div>;
            })}
          </div>
          <button onClick={onComplete} disabled={saving} className="mt-6 w-full max-w-md rounded-xl bg-indigo-600 text-white border-2 border-indigo-950 px-5 py-3 font-black shadow-[3px_3px_0px_0px_#1e1b4b]">Start Personalized Learning</button>
          <button onClick={restart} className="mt-3 inline-flex items-center gap-2 text-xs font-black text-indigo-600"><RotateCcw className="w-4 h-4" /> Retake Assessment</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-1 pb-6">
      <div className="bg-white rounded-3xl border-2 border-indigo-950 shadow-[5px_5px_0px_0px_#1e1b4b] overflow-hidden">
        <div className="bg-indigo-950 text-white p-6">
          <div className="flex items-center gap-3"><div className="w-12 h-12 rounded-2xl bg-amber-300 text-indigo-950 flex items-center justify-center"><Brain className="w-6 h-6" /></div><div><p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">Step 1 · Learner Model</p><h2 className="text-2xl font-black">Initial Learning Assessment</h2></div></div>
          <p className="mt-3 text-sm font-bold text-indigo-200">Hi {profile.name}! Answer these questions so the platform can understand your current topic strengths.</p>
          <div className="mt-5 h-2 rounded-full bg-indigo-800 overflow-hidden"><div className="h-full bg-amber-300 transition-all" style={{ width: `${progress}%` }} /></div>
          <div className="mt-2 flex justify-between text-[10px] font-black text-indigo-300"><span>Question {current + 1} of {questions.length}</span><span>{Math.round(progress)}%</span></div>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-3"><Target className="w-5 h-5 text-indigo-600" /><span className="text-xs font-black text-indigo-600 uppercase">{subjectLabels[question.subject]}</span></div>
          <h3 className="text-xl md:text-2xl font-black text-indigo-950 leading-tight">{question.question}</h3>
          <div className="grid gap-3 mt-6">
            {question.options.map((option, index) => {
              const isSelected = selected === index;
              const isCorrect = selected !== null && index === question.answer;
              return <button key={option} onClick={() => choose(index)} className={`w-full text-left rounded-2xl border-2 px-4 py-4 font-black transition-all ${isCorrect ? 'bg-emerald-100 border-emerald-700 text-emerald-900' : isSelected ? 'bg-amber-100 border-indigo-950 text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b]' : 'bg-indigo-50 border-indigo-200 text-indigo-950 hover:border-indigo-500'}`}><span className="inline-flex w-8 h-8 rounded-xl bg-white border border-indigo-200 items-center justify-center mr-3 text-xs">{String.fromCharCode(65 + index)}</span>{option}</button>;
            })}
          </div>
          {selected !== null && <div className="mt-5 rounded-2xl bg-sky-50 border-2 border-sky-200 p-4"><div className="flex gap-2"><Sparkles className="w-4 h-4 text-sky-600 mt-0.5" /><p className="text-xs font-bold text-sky-900">{selected === question.answer ? 'Correct! ' : 'Keep learning. '}{question.explanation}</p></div></div>}
          <button onClick={next} disabled={selected === null} className="mt-5 w-full rounded-xl bg-indigo-600 disabled:bg-indigo-200 disabled:border-indigo-200 text-white border-2 border-indigo-950 px-5 py-3 font-black shadow-[3px_3px_0px_0px_#1e1b4b] disabled:shadow-none inline-flex items-center justify-center gap-2">{current === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}<ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
};
