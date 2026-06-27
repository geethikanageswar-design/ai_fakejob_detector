import { FileText, BookOpen, Layers, Terminal } from 'lucide-react';

export default function Education() {
  const sections = [
    {
      title: "What is NLP?",
      icon: <FileText className="text-blue-600" />,
      content: "Natural Language Processing (NLP) is a branch of AI that helps computers understand, interpret, and manipulate human language. In this project, we use NLP to look for specific patterns, linguistic styles, and 'too-good-to-be-true' promises in job descriptions that are statistically linked to scams."
    },
    {
      title: "TF-IDF Vectorization",
      icon: <Layers className="text-blue-600" />,
      content: "Term Frequency-Inverse Document Frequency (TF-IDF) is a statistical measure used to evaluate how important a word is to a document in a collection. It helps the model ignore common words (like 'the', 'is') and focus on unique words that distinguish fake jobs from real ones."
    },
    {
      title: "Random Forest Classifier",
      icon: <Layers className="text-blue-600" />,
      content: "Random Forest is an ensemble learning method that operates by constructing a multitude of decision trees during training. It is chosen for this project because of its high accuracy and ability to handle the non-linear complexity of linguistic data without overfitting."
    },
    {
      title: "Handling Class Imbalance",
      icon: <Terminal className="text-blue-600" />,
      content: "Most job postings are real. If we train on raw data, the model might just guess 'Real' every time and still get 95% accuracy. We use techniques like SMOTE (Synthetic Minority Over-sampling) to generate synthetic 'fake' examples, forcing the model to actually learn the difference."
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {sections.map((s, i) => (
        <div key={i} className="bg-white p-6 rounded-xl border border-[#E1E2E4] shadow-sm hover:border-blue-200 transition-colors">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
            {s.icon}
          </div>
          <h3 className="text-lg font-bold mb-3">{s.title}</h3>
          <p className="text-sm text-[#5E6267] leading-relaxed">
            {s.content}
          </p>
        </div>
      ))}
      
      <div className="md:col-span-2 bg-[#1A1C1E] text-white p-8 rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BookOpen size={24} className="text-blue-400" />
            System Workflow
          </h3>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex-1 space-y-2">
              <p className="text-blue-400 font-mono text-xs font-bold uppercase tracking-widest">Step 01</p>
              <p className="text-sm">User pastes job description into the system.</p>
            </div>
            <div className="hidden md:block w-8 border-t border-dashed border-white/20"></div>
            <div className="flex-1 space-y-2">
              <p className="text-blue-400 font-mono text-xs font-bold uppercase tracking-widest">Step 02</p>
              <p className="text-sm">NLP Pipeline: Tokenization & TF-IDF Vectorization.</p>
            </div>
            <div className="hidden md:block w-8 border-t border-dashed border-white/20"></div>
            <div className="flex-1 space-y-2">
              <p className="text-blue-400 font-mono text-xs font-bold uppercase tracking-widest">Step 03</p>
              <p className="text-sm">Random Forest predicts probability of fraud.</p>
            </div>
            <div className="hidden md:block w-8 border-t border-dashed border-white/20"></div>
            <div className="flex-1 space-y-2">
              <p className="text-blue-400 font-mono text-xs font-bold uppercase tracking-widest">Step 04</p>
              <p className="text-sm">Threshold logic yields 'Real' or 'Fake' result.</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] -mr-32 -mt-32"></div>
      </div>
    </div>
  );
}
