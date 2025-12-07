
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { 
  Clock, AlertTriangle, CheckCircle2, XCircle, 
  ChevronRight, ChevronLeft, Timer, BrainCircuit, AlertOctagon, 
  HelpCircle, Trophy, RotateCcw, Key, Lock, LogIn,
  Shield, Car, Wrench, Siren, Stethoscope, Briefcase, DollarSign, Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { logToDiscord, QUIZ_WEBHOOK_URL } from '../../services/discordLog';
import { Quiz as QuizType, WebUser } from '../../types';
import { api } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';

const IconMap: any = {
    BrainCircuit, Shield, Car, Wrench, Siren, Stethoscope, 
    Briefcase, DollarSign, AlertOctagon, HelpCircle
};

const COOLDOWN_DURATION = 5 * 60 * 60 * 1000; 

const Quiz = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  
  const [quizzes, setQuizzes] = useState<QuizType[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<any>(null);
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [user, setUser] = useState<WebUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const init = async () => {
          try {
              // 1. Fetch Quizzes from API
              const quizData = await api.get('quizzes.php');
              if (Array.isArray(quizData)) {
                  // Ensure questions structure is robust
                  const parsedQuizzes = quizData.map((q: any) => ({
                      ...q,
                      questions: Array.isArray(q.questions) ? q.questions : (typeof q.questions === 'string' ? JSON.parse(q.questions || '[]') : [])
                  }));
                  setQuizzes(parsedQuizzes);
              } else {
                  setQuizzes([]);
              }

              // 2. Check Auth
              const storedUser = localStorage.getItem('newpixel_current_user');
              if (storedUser) {
                  const currentUser = JSON.parse(storedUser);
                  setUser(currentUser);
                  
                  const checkCooldown = () => {
                      const lastAttempt = localStorage.getItem(`newpixel_quiz_last_attempt_${currentUser.id}`);
                      if (lastAttempt) {
                          const timePassed = Date.now() - parseInt(lastAttempt, 10);
                          if (timePassed < COOLDOWN_DURATION) {
                              setCooldownRemaining(COOLDOWN_DURATION - timePassed);
                          } else {
                              setCooldownRemaining(0);
                          }
                      }
                  };
                  checkCooldown();
              }
          } catch (e) {
              console.error("Quiz Init Error", e);
          } finally {
              setLoading(false);
          }
      };

      init();
  }, []);

  useEffect(() => {
    let timer: any;
    if (started && !finished && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && started && !finished) {
      submitQuiz();
    }
    return () => clearInterval(timer);
  }, [started, finished, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const formatCooldown = (ms: number) => {
      const seconds = Math.floor((ms / 1000) % 60);
      const minutes = Math.floor((ms / (1000 * 60)) % 60);
      const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
      return `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleStart = (quiz: any) => {
    if (cooldownRemaining > 0) return;
    
    // SAFETY CHECK: Ensure quiz has questions
    if (!quiz.questions || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        addNotification('error', 'عذراً، هذا الاختبار لا يحتوي على أسئلة حالياً.');
        return;
    }

    setActiveQuiz(quiz);
    setTimeLeft(quiz.timeLimit * 60);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setStarted(true);
    setFinished(false);
    setCurrentQuestion(0);
  };

  const handleAnswer = (optionIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = optionIdx;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < activeQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    
    if (user) {
        localStorage.setItem(`newpixel_quiz_last_attempt_${user.id}`, Date.now().toString());
    }

    let correctCount = 0;
    activeQuiz.questions.forEach((q: any, idx: number) => {
        if (answers[idx] === q.correctOption) correctCount++;
    });

    const finalScore = Math.round((correctCount / activeQuiz.questions.length) * 100);
    const isPassed = finalScore >= activeQuiz.passingScore;
    setScore(finalScore);
    setFinished(true);

    if (user) {
        if (isPassed) {
            // Update User in DB
            try {
                await api.put('users.php', {
                    id: user.id,
                    isWhitelisted: 1, // API expects 1 or 0
                    status: 'active',
                    roleLabel: 'مواطن (Citizen)'
                });
                
                const updatedUser = { ...user, isWhitelisted: true, status: 'active' as const, roleLabel: 'مواطن (Citizen)' };
                localStorage.setItem('newpixel_current_user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            } catch (e) {
                console.error("Failed to update user status", e);
            }
        }

        logToDiscord(
            isPassed ? "🎉 نتيجة اختبار جديدة (ناجح)" : "📝 نتيجة اختبار جديدة (راسب)",
            `قام اللاعب **${user.username}** بإنهاء اختبار **${activeQuiz.title}**.`,
            isPassed ? "success" : "error",
            [
                { name: "اللاعب", value: user.username, inline: true },
                { name: "النتيجة", value: `${finalScore}%`, inline: true },
                { name: "درجة النجاح", value: `${activeQuiz.passingScore}%`, inline: true },
                { name: "الحالة", value: isPassed ? "مقبول ✅" : "مرفوض ❌", inline: true }
            ],
            QUIZ_WEBHOOK_URL
        );
    }
  };

  const getQuizIcon = (iconName?: string) => {
      return IconMap[iconName || 'BrainCircuit'] || BrainCircuit;
  };

  if (loading) {
      return (
          <div className="min-h-screen bg-[#050608] flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-respect-cyan animate-spin" />
          </div>
      );
  }

  if (!user) {
      return (
        <div className="min-h-screen pt-32 pb-20 bg-[#050608] relative overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
             <div className="text-center relative z-10 max-w-md px-4">
                 <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
                     <Lock size={40} className="text-gray-400" />
                 </div>
                 <h2 className="text-3xl font-black text-white mb-4">يجب تسجيل الدخول</h2>
                 <p className="text-gray-400 mb-8">لا يمكنك إجراء الاختبار أو التقديم على الوظائف دون تسجيل الدخول إلى حسابك.</p>
                 <button 
                    onClick={() => navigate('/login')}
                    className="px-8 py-4 bg-respect-blue hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-respect-blue/20 transition-all flex items-center justify-center gap-2 w-full"
                 >
                     <LogIn size={20} /> تسجيل الدخول
                 </button>
             </div>
        </div>
      );
  }

  if (!started) {
      return (
        <div className="min-h-screen pt-32 pb-20 bg-[#050608] relative overflow-hidden">
             <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
             <div className="container mx-auto px-4 relative z-10 animate-fade-in-up">
                 <div className="text-center mb-16">
                     <h1 className="text-5xl md:text-7xl font-black text-white mb-6">
                         اختبارات <span className="text-gradient-animate">نيو بكسل</span>
                     </h1>
                 </div>

                 {quizzes.length === 0 ? (
                     <div className="text-center py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/10">
                         <HelpCircle size={48} className="mx-auto mb-4 opacity-50" />
                         <p>لا توجد اختبارات متاحة حالياً.</p>
                     </div>
                 ) : (
                    <div className="flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
                        {quizzes.filter(q => q.isActive).map((quiz, idx) => {
                            const QuizIcon = getQuizIcon(quiz.icon);
                            const isLocked = cooldownRemaining > 0;
                            const hasQuestions = quiz.questions && Array.isArray(quiz.questions) && quiz.questions.length > 0;
                            
                            return (
                                <div 
                                    key={quiz.id}
                                    className={`group relative bg-[#0d0f12] rounded-[2rem] p-8 border border-white/5 transition-all duration-300 ${!isLocked && hasQuestions && 'hover:-translate-y-2 hover:shadow-2xl cursor-pointer'} overflow-hidden max-w-xl w-full text-center`}
                                    onClick={() => !isLocked && handleStart(quiz)}
                                >
                                    <h3 className="text-3xl font-bold text-white mb-3">{quiz.title}</h3>
                                    <div className="mt-8">
                                        {isLocked ? (
                                            <button disabled className="bg-red-500/10 text-red-400 border border-red-500/20 px-10 py-4 rounded-xl font-bold w-full">
                                                متاح بعد {formatCooldown(cooldownRemaining)}
                                            </button>
                                        ) : (
                                            <button 
                                                disabled={!hasQuestions}
                                                className={`px-10 py-4 rounded-xl font-bold w-full ${!hasQuestions ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-white text-black hover:bg-gray-200'}`}
                                            >
                                                {hasQuestions ? 'ابدأ الاختبار الآن' : 'غير متوفر (فارغ)'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                 )}
             </div>
        </div>
      );
  }

  if (finished) {
      const passed = score >= activeQuiz.passingScore;
      return (
        <div className="min-h-screen pt-32 pb-20 bg-[#050608] relative overflow-hidden flex items-center justify-center">
            <GlassCard className="max-w-2xl w-full p-12 text-center relative z-10 animate-zoom-in">
                <h2 className="text-5xl font-black text-white mb-4">{passed ? 'ألف مبروك! لقد نجحت' : 'للأسف، لم تنجح'}</h2>
                <div className="bg-[#050608]/50 p-6 rounded-2xl border border-white/10 max-w-sm mx-auto mb-8">
                    <span className="block text-gray-500 text-xs font-bold uppercase mb-2">النتيجة النهائية</span>
                    <span className={`text-4xl font-black ${passed ? 'text-green-400' : 'text-red-400'}`}>{score}%</span>
                </div>
                <button onClick={() => { setStarted(false); setFinished(false); }} className="px-10 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/5 transition-all">
                    العودة للرئيسية
                </button>
            </GlassCard>
        </div>
      );
  }

  // Safe Check before rendering Questions
  const question = activeQuiz?.questions?.[currentQuestion];

  if (!question) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-[#050608] text-white">
              <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">خطأ في تحميل السؤال</h2>
              <button onClick={() => setStarted(false)} className="px-6 py-2 bg-white text-black rounded-lg font-bold">عودة</button>
          </div>
      );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#050608] relative overflow-hidden flex flex-col items-center">
        <div className="container max-w-4xl mx-auto px-4 relative z-10 w-full">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                <div><h2 className="text-3xl font-black text-white mb-2">{activeQuiz.title}</h2></div>
                <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border font-mono text-xl font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-white'}`}><Timer size={24} />{formatTime(timeLeft)}</div>
            </div>

            <GlassCard className="p-8 md:p-12 mb-8 border-t border-white/10 relative overflow-hidden">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-8 leading-relaxed">
                    {question.text}
                </h3>
                <div className="space-y-4">
                    {question.options?.map((option: string, idx: number) => (
                        <button key={idx} onClick={() => handleAnswer(idx)} className={`w-full text-right p-6 rounded-2xl border transition-all text-lg font-medium flex items-center justify-between group ${answers[currentQuestion] === idx ? 'bg-respect-blue border-respect-blue text-white' : 'bg-[#09090b] border-white/10 text-gray-300'}`}>
                            <span className="flex items-center gap-4"><span className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold">{String.fromCharCode(65 + idx)}</span>{option}</span>
                        </button>
                    ))}
                </div>
            </GlassCard>

            <div className="flex justify-between">
                <button onClick={prevQuestion} disabled={currentQuestion === 0} className="px-8 py-4 bg-[#121217] text-white font-bold rounded-xl border border-white/10 hover:bg-white/5 disabled:opacity-50">السابق</button>
                {currentQuestion === activeQuiz.questions.length - 1 ? (
                    <button onClick={submitQuiz} disabled={answers.includes(-1)} className="px-10 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl">إنهاء الاختبار</button>
                ) : (
                    <button onClick={nextQuestion} className="px-8 py-4 bg-respect-blue hover:bg-blue-600 text-white font-bold rounded-xl">التالي</button>
                )}
            </div>
        </div>
    </div>
  );
};

export default Quiz;
