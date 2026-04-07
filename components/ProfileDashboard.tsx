import React from 'react';
import { motion } from 'motion/react';
import { Shield, Server, Cpu, Target, Award, Briefcase, ChevronRight, Activity, Zap, Globe, Lock } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ProfileData, Skill } from '../types';

const profileData: ProfileData = {
  name: "Mohammed Ilyes",
  title: "Expert en Cybersécurité & Intelligence Artificielle",
  score: 98.4,
  skills: [
    { name: "Infrastructure Cloud", level: 95, category: 'infra' },
    { name: "Sécurité Réseau", level: 98, category: 'security' },
    { name: "IA & Machine Learning", level: 92, category: 'stack' },
    { name: "Développement Full-Stack", level: 88, category: 'stack' },
    { name: "Pentesting", level: 96, category: 'security' },
    { name: "DevSecOps", level: 94, category: 'infra' },
  ],
  experience: [
    "Architecte Solution Sécurité - NetSecurePro (2023 - Présent)",
    "Ingénieur IA Senior - TechInnovate (2021 - 2023)",
    "Consultant Cybersécurité - GlobalGuard (2019 - 2021)",
  ],
  certifications: [
    "CISSP - Certified Information Systems Security Professional",
    "AWS Certified Solutions Architect - Professional",
    "Google Professional Cloud Architect",
    "CEH - Certified Ethical Hacker",
  ]
};

const SkillCard: React.FC<{ skill: Skill }> = ({ skill }) => {
  const getCategoryClass = () => {
    switch (skill.category) {
      case 'infra': return 'z-infra';
      case 'security': return 'z-security';
      case 'stack': return 'z-stack';
      case 'target': return 'z-target-blue';
      default: return '';
    }
  };

  const getIcon = () => {
    switch (skill.category) {
      case 'infra': return <Server size={16} />;
      case 'security': return <Shield size={16} />;
      case 'stack': return <Cpu size={16} />;
      case 'target': return <Target size={16} />;
      default: return <Activity size={16} />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded border flex flex-col gap-2 ${getCategoryClass()}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          {getIcon()}
          <span className="text-sm uppercase tracking-wider">{skill.name}</span>
        </div>
        <span className="text-xs font-mono">{skill.level}%</span>
      </div>
      <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${skill.level}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-current opacity-60"
        />
      </div>
    </motion.div>
  );
};

const ProfileDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-[#2c3e50] font-sans selection:bg-[#f0f0ff]">
      {/* Header */}
      <header className="z-header sticky top-0 z-50 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#f0f0ff] border border-[#c5c5f1] rounded flex items-center justify-center text-[#2c3e50]">
              <Lock size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight uppercase">Z-CORE // {profileData.name}</h1>
              <p className="text-sm text-gray-500 font-mono tracking-widest uppercase">{profileData.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest text-gray-400">Indice d'Employabilité</p>
              <div className="z-score text-xl">
                {profileData.score} <span className="text-xs opacity-50">/ 100</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-widest">Status: Actif</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Stats & Skills */}
        <div className="lg:col-span-8 space-y-6">
          {/* Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="z-card flex items-center gap-4">
              <div className="p-3 rounded bg-blue-50 text-blue-600">
                <Globe size={24} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400">Portée</p>
                <p className="font-bold">Internationale</p>
              </div>
            </div>
            <div className="z-card flex items-center gap-4">
              <div className="p-3 rounded bg-orange-50 text-orange-600">
                <Zap size={24} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400">Réactivité</p>
                <p className="font-bold">Haute Fidélité</p>
              </div>
            </div>
            <div className="z-card flex items-center gap-4">
              <div className="p-3 rounded bg-green-50 text-green-600">
                <Award size={24} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-400">Expertise</p>
                <p className="font-bold">Certifiée</p>
              </div>
            </div>
          </div>

          {/* Skills Visualization */}
          <div className="z-card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                <Activity size={16} /> Matrice des Compétences
              </h2>
              <span className="text-[10px] font-mono text-gray-400 uppercase">Analyse en temps réel</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profileData.skills.map((skill, idx) => (
                <SkillCard key={idx} skill={skill} />
              ))}
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="z-card">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4">Équilibre Technique</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={profileData.skills}>
                    <PolarGrid stroke="#d1d1d1" />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: '#666' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                    <Radar
                      name="Mohammed Ilyes"
                      dataKey="level"
                      stroke="#4db6ac"
                      fill="#4db6ac"
                      fillOpacity={0.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="z-card">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4">Progression Annuelle</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: '2021', val: 75 },
                    { name: '2022', val: 82 },
                    { name: '2023', val: 89 },
                    { name: '2024', val: 95 },
                    { name: '2025', val: 98 },
                  ]}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ fontSize: '10px', borderRadius: '4px', border: '1px solid #d1d1d1' }}
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    />
                    <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                      {[0, 1, 2, 3, 4].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 4 ? '#4db6ac' : '#d1d1d1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Experience & Certs */}
        <div className="lg:col-span-4 space-y-6">
          {/* Experience */}
          <div className="z-card">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
              <Briefcase size={16} /> Parcours Professionnel
            </h2>
            <div className="space-y-6">
              {profileData.experience.map((exp, idx) => (
                <div key={idx} className="relative pl-6 border-l border-[#d1d1d1]">
                  <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-[#2c3e50]" />
                  <p className="text-sm font-medium leading-relaxed">{exp}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div className="z-card">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
              <Award size={16} /> Certifications Clés
            </h2>
            <div className="space-y-3">
              {profileData.certifications.map((cert, idx) => (
                <div key={idx} className="p-3 rounded border border-[#d1d1d1] bg-gray-50 flex items-center gap-3 group hover:border-[#4db6ac] transition-colors cursor-default">
                  <div className="text-gray-400 group-hover:text-[#4db6ac] transition-colors">
                    <ChevronRight size={14} />
                  </div>
                  <span className="text-xs font-medium">{cert}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Contact / Footer Widget */}
          <div className="z-card z-target-green">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-white border border-[#c5e1a5] text-green-700">
                <Globe size={16} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest">Disponibilité</h3>
            </div>
            <p className="text-xs leading-relaxed text-gray-600 mb-4">
              Ouvert aux opportunités stratégiques en architecture de sécurité et déploiement d'IA souveraine.
            </p>
            <button className="w-full py-2 bg-[#2c3e50] text-white text-[10px] uppercase tracking-[0.2em] font-bold rounded hover:bg-black transition-colors">
              Contacter l'Expert
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto p-6 border-t border-[#d1d1d1] mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-gray-400">
            <span>Z-CORE // H202.Ia</span>
            <span className="opacity-30">|</span>
            <span>Mohammed Ilyes Profile</span>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
            © 2026 NetSecurePro. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProfileDashboard;
