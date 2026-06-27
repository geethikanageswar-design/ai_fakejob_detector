import { Shield, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';

export default function Detector() {
  const [jobDescription, setJobDescription] = useState('');
  const [hasLogo, setHasLogo] = useState(false);
  const [salaryRange, setSalaryRange] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handlePredict = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          description: jobDescription,
          has_company_logo: hasLogo,
          salary_range: salaryRange
        })
      });
      const data = await response.json();
      
      // Artificial delay for "processing feel"
      setTimeout(() => {
        setResult(data);
        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-[#E1E2E4] shadow-sm">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Shield className="text-blue-600" size={20} />
            Job Scanner
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#5E6267] mb-2 uppercase tracking-wide">
                Paste Job Description
              </label>
              <textarea 
                className="w-full h-64 p-4 bg-[#F8F9FA] border border-[#E1E2E4] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm leading-relaxed"
                placeholder="Paste the full job text here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#5E6267] mb-2 uppercase tracking-wide">
                  Has Company Logo?
                </label>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setHasLogo(true)}
                    className={`px-4 py-2 rounded-md text-sm font-medium border transition-all ${hasLogo ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-[#5E6267] border-[#E1E2E4] hover:bg-[#F8F9FA]'}`}
                  >
                    Yes
                  </button>
                  <button 
                    onClick={() => setHasLogo(false)}
                    className={`px-4 py-2 rounded-md text-sm font-medium border transition-all ${!hasLogo ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-[#5E6267] border-[#E1E2E4] hover:bg-[#F8F9FA]'}`}
                  >
                    No
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#5E6267] mb-2 uppercase tracking-wide">
                  Salary Range (Optional)
                </label>
                <input 
                  type="text"
                  placeholder="e.g. 50k - 80k"
                  className="w-full p-2 bg-[#F8F9FA] border border-[#E1E2E4] rounded-lg text-sm outline-none focus:ring-1 focus:ring-blue-500"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                />
              </div>
            </div>

            <button 
              onClick={handlePredict}
              disabled={loading || !jobDescription.trim()}
              className="w-full py-4 bg-[#1A1C1E] text-white rounded-lg font-bold hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Run Forensic Analysis'}
            </button>
          </div>
        </div>
      </div>

      {/* Result Section */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-[#E1E2E4] shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center">
          {!result && !loading && (
            <div className="text-[#8E9196]">
              <div className="w-16 h-16 bg-[#F1F3F5] rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield size={32} />
              </div>
              <p className="font-medium">Analysis results will appear here</p>
              <p className="text-sm">Paste a job posting to begin detection</p>
            </div>
          )}

          {loading && (
            <div className="space-y-4">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
              <p className="font-mono text-sm uppercase tracking-widest text-blue-600">Analyzing patterns...</p>
              <div className="w-48 h-1.5 bg-[#F1F3F5] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-600"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
            </div>
          )}

          {result && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full space-y-6"
            >
              <div className={`p-8 rounded-2xl ${result.is_fake ? 'bg-red-50 border border-red-100' : 'bg-emerald-50 border border-emerald-100'}`}>
                {result.is_fake ? (
                  <AlertCircle className="text-red-600 mx-auto mb-4" size={56} />
                ) : (
                  <CheckCircle className="text-emerald-600 mx-auto mb-4" size={56} />
                )}
                
                <h3 className={`text-2xl font-black mb-2 uppercase tracking-tight ${result.is_fake ? 'text-red-700' : 'text-emerald-700'}`}>
                  {result.is_fake ? 'Suspicious Posting Detected' : 'Likely Legitimate Posting'}
                </h3>
                <p className="text-sm font-semibold opacity-70 mb-6">
                  {result.is_fake ? 'Analysis suggests this job might be a scam.' : 'Analysis suggests this is a valid job opportunity.'}
                </p>

                <div className="flex items-center justify-center gap-8 md:gap-12">
                  <div className="text-center">
                    <p className="text-xs uppercase font-bold tracking-widest opacity-50 mb-1">Fraud Probability</p>
                    <p className={`text-4xl font-mono font-black ${result.is_fake ? 'text-red-600' : 'text-emerald-600'}`}>
                      {result.confidence}%
                    </p>
                  </div>
                  <div className="w-[1px] h-12 bg-[#E1E2E4]"></div>
                  <div className="text-center">
                    <p className="text-xs uppercase font-bold tracking-widest opacity-50 mb-1">Risk Level</p>
                    <p className={`text-xl font-black uppercase tracking-wider ${
                      result.risk_level === 'Low Risk' ? 'text-emerald-600' :
                      result.risk_level === 'Medium Risk' ? 'text-amber-600' :
                      result.risk_level === 'High Risk' ? 'text-orange-600' : 'text-red-700'
                    }`}>
                      {result.risk_level}
                    </p>
                  </div>
                </div>
              </div>

              {/* Forensic Details */}
              <div className="text-left space-y-4">
                {/* Flags/Signals */}
                {((result.high_risk_features && result.high_risk_features.length > 0) || 
                  (result.low_risk_features && result.low_risk_features.length > 0)) && (
                  <div className="p-4 bg-white rounded-lg border border-[#E1E2E4] space-y-3">
                    {result.high_risk_features && result.high_risk_features.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-red-600 mb-2 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                          Risk Factors Flagged
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#1A1C1E]/80">
                          {result.high_risk_features.map((f: string, idx: number) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {result.high_risk_features && result.high_risk_features.length > 0 && 
                     result.low_risk_features && result.low_risk_features.length > 0 && (
                      <hr className="border-t border-gray-150" />
                    )}
                    {result.low_risk_features && result.low_risk_features.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                          Trust Indicators
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#1A1C1E]/80">
                          {result.low_risk_features.map((f: string, idx: number) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Model stats */}
                <div className="bg-[#F8F9FA] p-4 rounded-lg border border-[#E1E2E4]">
                  <h4 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    Forensic Breakdown
                  </h4>
                  <ul className="space-y-2">
                    <li className="text-xs flex items-center justify-between">
                      <span className="text-[#5E6267]">NLP Classification Threshold</span>
                      <span className="font-mono">{'>'} 50.0%</span>
                    </li>
                    <li className="text-xs flex items-center justify-between">
                      <span className="text-[#5E6267]">Model used</span>
                      <span className="font-mono">{result.model_type || "Random Forest"}</span>
                    </li>
                    <li className="text-xs flex items-center justify-between">
                      <span className="text-[#5E6267]">Vectorization</span>
                      <span className="font-mono">{result.vectorization || "TF-IDF (5000 features)"}</span>
                    </li>
                    <li className="text-xs flex items-center justify-between">
                      <span className="text-[#5E6267]">Pipeline Status</span>
                      <span className="font-mono text-emerald-600 font-bold">{result.pipeline_status || "Active"}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <p className="text-[10px] text-[#8E9196] leading-relaxed">
                Note: This is a classification based on machine learning patterns. 
                Always perform manual due diligence before sharing personal details.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
