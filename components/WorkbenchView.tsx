import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  CheckCircle2, 
  HelpCircle, 
  Gauge, 
  Calculator, 
  ClipboardList, 
  FileText, 
  Plus, 
  Trash2, 
  Zap, 
  ShieldAlert, 
  Tv, 
  Lightbulb, 
  Layers, 
  Save, 
  Bookmark,
  Sparkles,
  Search,
  CheckSquare,
  Square,
  AlertTriangle
} from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'High' | 'Medium' | 'Low';
  category: 'Repairs' | 'Maintenance' | 'Administration' | 'Parts';
}

interface ScratchpadNote {
  id: string;
  title: string;
  content: string;
  date: string;
  tag: 'Diagnostic' | 'Symptom Log' | 'Parts Request' | 'Handover' | 'General';
}

export const WorkbenchView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'fault_guide' | 'calculator' | 'checklist' | 'scratchpad'>('fault_guide');

  // --- FAULT GUIDE STATE ---
  const [faultSearch, setFaultSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Backlight' | 'Panel' | 'Power' | 'Mainboard'>('All');

  // --- LED & RESISTOR CALCULATOR STATE ---
  const [ledCount, setLedCount] = useState<number>(30);
  const [ledVoltage, setLedVoltage] = useState<number>(3); // 3V or 6V
  const [parallelStrips, setParallelStrips] = useState<number>(3);
  const [r1, setR1] = useState<string>('2.2');
  const [r2, setR2] = useState<string>('2.2');
  const [r3, setR3] = useState<string>('3.3');
  const [r4, setR4] = useState<string>(''); // Optional fourth resistor

  // --- CHECKLIST STATE ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newTaskCategory, setNewTaskCategory] = useState<'Repairs' | 'Maintenance' | 'Administration' | 'Parts'>('Repairs');

  // --- SCRATCHPAD STATE ---
  const [notes, setNotes] = useState<ScratchpadNote[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTag, setNoteTag] = useState<ScratchpadNote['tag']>('General');

  // --- PERSISTENCE & DEFAULTS ---
  useEffect(() => {
    // Load Tasks
    const storedTasks = localStorage.getItem('flowrepair_tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    } else {
      const defaultTasks: Task[] = [
        { id: 't1', text: "Verify newly arrived TVs: check panel crack status & log serial numbers", completed: false, priority: 'High', category: 'Repairs' },
        { id: 't2', text: "Initiate 2-hour stress test on all completed backlight strip repairs", completed: false, priority: 'High', category: 'Repairs' },
        { id: 't3', text: "Clean solder flux residue and dry adhesives from the COF bonding machine blade", completed: false, priority: 'Medium', category: 'Maintenance' },
        { id: 't4', text: "Audit inventory levels for Samsung 43-inch UHD LED lens strip sets", completed: false, priority: 'Low', category: 'Parts' },
        { id: 't5', text: "Contact customers with pending quote approvals for cost authorizations", completed: false, priority: 'Medium', category: 'Administration' },
        { id: 't6', text: "Strip salvageable mainboards and PSU components from non-repairable cracked panels", completed: false, priority: 'Low', category: 'Maintenance' }
      ];
      setTasks(defaultTasks);
      localStorage.setItem('flowrepair_tasks', JSON.stringify(defaultTasks));
    }

    // Load Notes
    const storedNotes = localStorage.getItem('flowrepair_notes');
    if (storedNotes) {
      const parsedNotes = JSON.parse(storedNotes);
      setNotes(parsedNotes);
      if (parsedNotes.length > 0) {
        setActiveNoteId(parsedNotes[0].id);
        setNoteTitle(parsedNotes[0].title);
        setNoteContent(parsedNotes[0].content);
        setNoteTag(parsedNotes[0].tag);
      }
    } else {
      const defaultNotes: ScratchpadNote[] = [
        {
          id: 'n1',
          title: 'Quick TV Diagnostic Bench Notes',
          content: `[TV Model]: Samsung UE50TU8000\n[Symptom]: TV cycles power continuously. Backlights flash briefly.\n\n[Measurements]:\n- PSU Standby Power: 13V (Stable)\n- T-Con VGH Voltage: Jumps to 28V then drops to 0V\n- T-Con VGL Voltage: Jumps to -6V then drops to 0V\n\n[Diagnosis]: Side COF panel short circuit on Left side. \n[Action Required]: Bypass clock lines CKV1, CKV2 or perform the tape isolation method on T-con ribbon pin 12-18.`,
          date: new Date().toLocaleDateString(),
          tag: 'Diagnostic'
        }
      ];
      setNotes(defaultNotes);
      setActiveNoteId(defaultNotes[0].id);
      setNoteTitle(defaultNotes[0].title);
      setNoteContent(defaultNotes[0].content);
      setNoteTag(defaultNotes[0].tag);
      localStorage.setItem('flowrepair_notes', JSON.stringify(defaultNotes));
    }
  }, []);

  // Sync tasks
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('flowrepair_tasks', JSON.stringify(newTasks));
  };

  // Sync notes
  const saveNotes = (newNotes: ScratchpadNote[]) => {
    setNotes(newNotes);
    localStorage.setItem('flowrepair_notes', JSON.stringify(newNotes));
  };

  // --- FAULT GUIDE MANUAL DATABASE ---
  const faultGuide = [
    {
      id: 'fg1',
      title: 'Backlight failures (Sound OK, dark display)',
      category: 'Backlight',
      symptom: 'TV turns on, sound is present, standby light is stable, but screen remains black (shows brief logo flash or a faint image under flashlight test).',
      cause: 'Burned out series LED beads inside one or multiple backlight strips, tripping the LED driver over-voltage/over-current security latch.',
      testPoints: [
        { point: 'V_LED+ Output', normal: 'Calculated driver voltage (typically 80V - 180V DC depending on panel size)', notes: 'Measure during the brief logo startup flash.' },
        { point: 'LED Return Cathode', normal: '1V to 5V DC', notes: 'If jumps very high then drops, LED string is open circuit.' }
      ],
      solution: '1. Safely disassemble the LCD panel stack.\n2. Use an LED backlighting tester (e.g., 0-300V auto-tester) to locate the defective bead or strip.\n3. Replace the ENTIRE set of backlight strips with new aluminum backing strips for optimal heat dissipation.\n4. Perform a Current Limit Resistor Mod (see Calculator tab) on the power board to increase longevity.'
    },
    {
      id: 'fg2',
      title: 'Double Image & Vertical Jitter / Flicker',
      category: 'Panel',
      symptom: 'The TV screen shows vertical shaking, double images, ghosting text, or horizontal colored bands flickering.',
      cause: 'Short circuits inside the Gate Driver ICs embedded directly on the TFT panel glass, usually on the Samsung or Sony UHD panels.',
      testPoints: [
        { point: 'CKV1, CKV2 Clock lines', normal: 'Alternating square wave (approx -6V to +28V)', notes: 'Check on T-Con test points with oscilloscope or V-meter.' },
        { point: 'VGH (Gate High)', normal: '+24V to +32V DC', notes: 'Must be highly stable.' },
        { point: 'VGL (Gate Low)', normal: '-5V to -12V DC', notes: 'Must be highly stable.' }
      ],
      solution: '1. Use the Tape Isolation Method (Tape Block Hack): Place a thin 2-4mm strip of clear tape on the T-Con FFC ribbon cable to block the shorted clock signals (CKV1, CKV2, CKVB1, CKVB2, STVP).\n2. Apply the tape on either the left ribbon or right ribbon (never both). Test which side resolves the double image.\n3. If COF tabs are present, locate the Gate COF pinouts and solder a direct bypass wire from T-Con VGH to the COF side test pad if the internal glass line is entirely burned.'
    },
    {
      id: 'fg3',
      title: 'Samsung Bootloop / Continuously Blinking LED',
      category: 'Power',
      symptom: 'TV Standby red light blinks twice in a cycle, clicking sound is heard, TV restarts continuously, backlights flash for half a second.',
      cause: 'Severe short circuit on the panel (glass panel, COF, or T-con), which prompts the Mainboard to shut down the PSU via the POWER_ON line.',
      testPoints: [
        { point: 'Power_On / PS_ON Pin', normal: '3.3V DC (High)', notes: 'If cycling between 0V and 3.3V, Mainboard is shutting down PSU due to protection mode.' },
        { point: 'PSU Vamp / 13V Output', normal: '12.8V - 13.1V DC', notes: 'Should remain steady. If drop/surges, check PSU flyback transformer.' }
      ],
      solution: '1. Disconnect the left FFC ribbon cable between T-Con/Panel and Mainboard. Turn on TV.\n2. If TV turns on on one half of the screen (showing white or clear half), the short-circuit is localized to the disconnected panel board or glass side.\n3. Sift through SMD ceramic capacitors on the panel PCB using a multimeter in Continuity mode to detect shorted decoupling capacitors.\n4. Desolder and replace any shorted 10uF panel capacitors.'
    },
    {
      id: 'fg4',
      title: 'White Screen / Blank Bright Screen (No data)',
      category: 'Panel',
      symptom: 'Screen is completely white, bright and uniform. There is sound and control response, but zero graphics or menus display.',
      cause: 'The LCD Panel is receiving backlight illumination but is entirely missing the primary 12V VCC digital logic rail, leaving pixel transistors inactive.',
      testPoints: [
        { point: 'Panel_VCC (T-Con input)', normal: '+12.0V DC', notes: 'Measure right at the metal SMD protection fuse on T-Con.' },
        { point: 'T-Con Fuse continuity', normal: '0.2 Ohms', notes: 'Must measure in powered-down continuity mode.' },
        { point: 'AVDD / VDA Converter', normal: '+15V to +17V DC', notes: 'Generated on T-Con DC-DC converter IC.' }
      ],
      solution: '1. Check the 12V surface-mount SMD fuse near the LVDS ribbon connector on the T-Con board.\n2. If the fuse is blown, do NOT bridge it immediately! Check for a short circuit on the T-Con 12V rail first (pin to ground).\n3. If a short to ground is found, look for cracked ceramic decoupling capacitors near the DC-DC converter IC.\n4. Replace shorted capacitors and install a matching 12V 3A SMD fuse.'
    },
    {
      id: 'fg5',
      title: 'Half Screen Black or Vertical Bar (Solid)',
      category: 'Panel',
      symptom: 'Exactly half of the screen is missing image or displays solid vertical thick black, white, or multi-colored wide bar.',
      cause: 'Failed connection or burned source Driver Chip-On-Film (COF) bonding. Usually triggered by liquid ingress (corrosive liquid running down screen during cleaning).',
      testPoints: [
        { point: 'Source COF Flex temperature', normal: 'Warm (approx 35°C)', notes: 'Caution: A damaged COF will feel extremely hot to the touch.' },
        { point: 'VCC_COF', normal: '3.3V DC', notes: 'Measures at PCB side edge of the COF.' }
      ],
      solution: '1. Inspect the source PCB connector and the flexible COF ribbon under a magnifying glass.\n2. Clean corrosive liquid blue/green residue with high-purity Isopropyl Alcohol (IPA) and soft fiberglass brush.\n3. If any copper traces are completely eaten by corrosion, solder ultra-fine magnet wire (0.02mm) to bypass the connection under a microscope.\n4. If the silicon driver IC embedded in the COF is burned/cracked, the panel must be sent to an AC COF Hot-Bar Bonding Machine for full flex replacement.'
    }
  ];

  const filteredFaults = faultGuide.filter(fg => {
    const matchesSearch = fg.title.toLowerCase().includes(faultSearch.toLowerCase()) || 
                          fg.symptom.toLowerCase().includes(faultSearch.toLowerCase()) ||
                          fg.solution.toLowerCase().includes(faultSearch.toLowerCase());
    const matchesCat = selectedCategory === 'All' || fg.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // --- CALCULATOR COMPUTATIONS ---
  // 1. Backlight Driver total voltage & compatibility
  const totalLedVoltage = ledCount * ledVoltage;
  const recommendedDriverMin = Math.round(totalLedVoltage * 0.95);
  const recommendedDriverMax = Math.round(totalLedVoltage * 1.15);

  // 2. Longevity Resistor Parallel calculation
  const calculatedOriginalResistance = (() => {
    const list = [parseFloat(r1), parseFloat(r2), parseFloat(r3), parseFloat(r4)].filter(n => !isNaN(n) && n > 0);
    if (list.length === 0) return 0;
    const invSum = list.reduce((sum, val) => sum + (1 / val), 0);
    return Math.round((1 / invSum) * 1000) / 1000;
  })();

  const calculatedModifiedResistance = (() => {
    // If we desolder the LAST resistor (usually the highest or lowest to decrease current)
    const list = [parseFloat(r1), parseFloat(r2), parseFloat(r3), parseFloat(r4)].filter(n => !isNaN(n) && n > 0);
    if (list.length <= 1) return calculatedOriginalResistance;
    
    // Simulating desoldering ONE resistor (remove r3, or the last active item)
    list.pop(); // Remove the last parallel resistor
    const invSum = list.reduce((sum, val) => sum + (1 / val), 0);
    return Math.round((1 / invSum) * 1000) / 1000;
  })();

  const currentReductionPercent = (() => {
    if (calculatedOriginalResistance === 0 || calculatedModifiedResistance === 0) return 0;
    // Current is inversely proportional to resistance: I = V_ref / R_set
    // So: I_mod / I_orig = R_orig / R_mod
    // Reduction = 1 - (R_orig / R_mod)
    const ratio = calculatedOriginalResistance / calculatedModifiedResistance;
    return Math.round((1 - ratio) * 100);
  })();

  // --- CHECKLIST HANDLERS ---
  const handleToggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks(updated);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: Task = {
      id: 'task_' + Date.now(),
      text: newTaskText.trim(),
      completed: false,
      priority: newTaskPriority,
      category: newTaskCategory
    };

    const updated = [newTask, ...tasks];
    saveTasks(updated);
    setNewTaskText('');
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
  };

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const taskProgressPercent = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  // --- SCRATCHPAD HANDLERS ---
  const handleCreateNewNote = () => {
    const newNote: ScratchpadNote = {
      id: 'note_' + Date.now(),
      title: 'New Bench Scratch Note',
      content: 'Bench measurements:\n- PSU Standby:\n- T-Con VGH:\n- T-Con VGL:\n- LED Tester:\n\nNotes:\n',
      date: new Date().toLocaleDateString(),
      tag: 'General'
    };

    const updated = [newNote, ...notes];
    saveNotes(updated);
    setActiveNoteId(newNote.id);
    setNoteTitle(newNote.title);
    setNoteContent(newNote.content);
    setNoteTag(newNote.tag);
  };

  const handleSaveNote = () => {
    if (!activeNoteId) return;
    
    const updated = notes.map(n => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          title: noteTitle,
          content: noteContent,
          tag: noteTag,
          date: new Date().toLocaleDateString()
        };
      }
      return n;
    });

    saveNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    saveNotes(updated);
    if (updated.length > 0) {
      setActiveNoteId(updated[0].id);
      setNoteTitle(updated[0].title);
      setNoteContent(updated[0].content);
      setNoteTag(updated[0].tag);
    } else {
      setActiveNoteId(null);
      setNoteTitle('');
      setNoteContent('');
      setNoteTag('General');
    }
  };

  const handleSelectNote = (note: ScratchpadNote) => {
    setActiveNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteTag(note.tag);
  };

  const injectTemplate = (type: 'symptom' | 'voltages' | 'parts') => {
    let template = '';
    if (type === 'symptom') {
      template = `\n\n=== DEVICE SPECIFIC DIAGNOSTIC ===\n[Model]: \n[Age]: \n[Symptom Description]: \n[Main IC Temp]: `;
    } else if (type === 'voltages') {
      template = `\n\n=== VOLTAGE BENCHMARK CHECK ===\n- PSU power pin: ___ V\n- VGH (Gate High): ___ V\n- VGL (Gate Low): ___ V\n- VDD (Main logic): ___ V\n- AVDD (Analog source): ___ V\n- VCOM (Common bias): ___ V`;
    } else if (type === 'parts') {
      template = `\n\n=== NEEDED REPLACEMENT COMPONENT ===\n[Required Part]: \n[Model Code/Serial]: \n[Supplier/Salvage Source]: \n[Target Budget (IQD)]: `;
    }
    setNoteContent(prev => prev + template);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden animate-in fade-in duration-300">
      
      {/* Top Banner and Navigation Tabs */}
      <div className="p-6 border-b border-slate-200 bg-slate-50/50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/10">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
                Daily Workshop Helper
                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                  Offline-First
                </span>
              </h2>
              <p className="text-xs text-slate-500">Interactive troubleshooting, hardware calculators, checklists, and scratchpads.</p>
            </div>
          </div>
          
          <div className="text-right text-xs font-mono text-slate-400 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded">
            🛠️ Bench Active Time: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap border border-slate-200 bg-slate-100 rounded-lg p-1 w-full max-w-2xl">
          <button
            onClick={() => setActiveTab('fault_guide')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'fault_guide'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-800'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            Symptom Fault Guide
          </button>
          
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'calculator'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Backlight Calculator
          </button>
          
          <button
            onClick={() => setActiveTab('checklist')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'checklist'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-800'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Workshop Tasks ({tasks.filter(t=>!t.completed).length})
          </button>
          
          <button
            onClick={() => setActiveTab('scratchpad')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'scratchpad'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Bench Scratchpad
          </button>
        </div>
      </div>

      {/* Main Tab View Contents */}
      <div className="flex-1 overflow-auto p-6 bg-slate-50/20">
        
        {/* TAB 1: SYMPTOM FAULT GUIDE */}
        {activeTab === 'fault_guide' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Search symptom, model, or bypass solution..." 
                  value={faultSearch}
                  onChange={(e) => setFaultSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto py-1">
                {(['All', 'Backlight', 'Panel', 'Power', 'Mainboard'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {filteredFaults.length > 0 ? (
                filteredFaults.map(fg => (
                  <div key={fg.id} className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200/50">
                          {fg.category} Issue
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-800 text-base">{fg.title}</h3>
                    </div>

                    <div className="p-5 space-y-4">
                      {/* Symptom block */}
                      <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Visual Symptoms:
                        </div>
                        <p className="text-xs text-slate-600 bg-amber-500/5 p-3 rounded-lg border border-amber-500/10 leading-relaxed font-medium">
                          {fg.symptom}
                        </p>
                      </div>

                      {/* Cause block */}
                      <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Root Technical Cause:
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {fg.cause}
                        </p>
                      </div>

                      {/* Voltages Cheat Sheet */}
                      <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-indigo-500 animate-pulse" />
                          Diagnostics & Voltages cheat-sheet:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200/60 font-mono text-xs">
                          {fg.testPoints.map((tp, idx) => (
                            <div key={idx} className="bg-white p-2 rounded border border-slate-150 flex flex-col justify-between shadow-xs">
                              <span className="font-bold text-slate-700 text-[11px] border-b border-slate-100 pb-1 mb-1">{tp.point}</span>
                              <span className="text-indigo-600 font-bold text-xs">{tp.normal}</span>
                              <span className="text-[10px] text-slate-400 mt-1 leading-snug">{tp.notes}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Solutions bypass Hack */}
                      <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          Solder / Bypass Action Plan:
                        </div>
                        <div className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-150 leading-relaxed whitespace-pre-wrap">
                          {fg.solution}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-slate-400">
                  <HelpCircle className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                  <p className="font-medium text-slate-500">No diagnostic guides match your query.</p>
                  <p className="text-xs mt-1 text-slate-400">Try searching "tape", "Samsung", "bypass" or "VGH".</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: BACKLIGHT & MOD CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left: LED String Sizing */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">LED Replacement String Sizing</h3>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">LED Beads (Total Count)</label>
                    <input 
                      type="number" 
                      value={ledCount}
                      onChange={(e) => setLedCount(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Voltage Per LED Bead</label>
                    <select
                      value={ledVoltage}
                      onChange={(e) => setLedVoltage(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    >
                      <option value={3}>3 Volts (Standard)</option>
                      <option value={6}>6 Volts (UHD High-power)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Parallel LED Strips</label>
                    <input 
                      type="number" 
                      value={parallelStrips}
                      onChange={(e) => setParallelStrips(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                </div>

                {/* Voltage Calculator Result Card */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 space-y-4 shadow-md">
                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                    <span>Backlight Drive Requirement</span>
                    <span className="text-amber-400 font-bold font-mono">Series Math</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-300">Total Nominal LED Voltage:</span>
                    <span className="text-2xl font-bold font-mono text-emerald-400">{totalLedVoltage}V <span className="text-xs">DC</span></span>
                  </div>

                  <div className="space-y-2 text-xs border-t border-slate-800/80 pt-3">
                    <div className="flex justify-between text-slate-400">
                      <span>Minimum Startup Driver threshold:</span>
                      <span className="font-mono text-slate-200 font-bold">{recommendedDriverMin}V DC</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Maximum Latch protection cap:</span>
                      <span className="font-mono text-slate-200 font-bold">{recommendedDriverMax}V DC</span>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded-lg text-[11px] text-slate-300 leading-relaxed border border-slate-700/50">
                    <span className="font-bold text-amber-300">Bench Tip:</span> Use a digital LED Tester to drive the strip alone first. If actual voltage is ±10V away from nominal {totalLedVoltage}V, there is likely a dead/shorted LED bead hiding inside the light guide plates.
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Current reduction Longevity Mod Calculator */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <Gauge className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">PSU Current Mod Resistor Hack</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10 text-xs text-slate-600 leading-relaxed space-y-2">
                  <p className="font-semibold text-indigo-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    How this TV repair secret works:
                  </p>
                  <p>
                    TV Power boards (PSU) use parallel SMD feedback resistors (connected to LED feedback source pin) to set the LED drive current. By desoldering and removing **one** of these resistors, you increase the overall equivalent resistance. According to Ohm's Law, this drops the constant current delivered to the new LEDs, increasing backlight lifetime by 300% while barely affecting visual screen brightness.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-500">Measure & enter parallel resistors (R_set):</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-bold">R1 (Ω)</label>
                      <input 
                        type="text" 
                        value={r1}
                        placeholder="e.g. 2.2"
                        onChange={(e) => setR1(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-bold">R2 (Ω)</label>
                      <input 
                        type="text" 
                        value={r2}
                        placeholder="e.g. 2.2"
                        onChange={(e) => setR2(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-bold">R3 (Ω) (Will remove)</label>
                      <input 
                        type="text" 
                        value={r3}
                        placeholder="e.g. 3.3"
                        onChange={(e) => setR3(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-bold">R4 (Ω) (Optional)</label>
                      <input 
                        type="text" 
                        value={r4}
                        placeholder="None"
                        onChange={(e) => setR4(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-indigo-500 text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Mod Result comparison card */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="bg-white p-3 rounded-lg border border-slate-150">
                    <span className="text-[10px] text-slate-400 block font-bold">ORIGINAL R_SET:</span>
                    <span className="text-slate-800 font-bold text-sm block mt-1">{calculatedOriginalResistance} Ω</span>
                    <span className="text-[9px] text-slate-400 block mt-1">High constant-current</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-150">
                    <span className="text-[10px] text-slate-400 block font-bold">MODIFIED R_SET:</span>
                    <span className="text-indigo-600 font-bold text-sm block mt-1">{calculatedModifiedResistance} Ω</span>
                    <span className="text-[9px] text-indigo-400 font-bold block mt-1">Removing Resistor 3</span>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-emerald-600 block font-bold uppercase">Drive Current Reduction:</span>
                      <span className="text-emerald-700 font-extrabold text-base block mt-0.5">-{currentReductionPercent}%</span>
                    </div>
                    <span className="text-[9px] text-emerald-600 font-medium leading-snug">Saves LEDs from excessive heat degradation!</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: DAILY CHECKS AND TASK LIST */}
        {activeTab === 'checklist' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Checklist items list */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Bench Handover & Maintenance Checklist</h3>
                  <p className="text-xs text-slate-500">Track key shop procedures for daily quality assurance.</p>
                </div>
                
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-1.5 text-center shrink-0">
                  <span className="block text-[10px] font-bold text-indigo-600 uppercase">Shift Completion:</span>
                  <span className="text-sm font-extrabold text-indigo-800 font-mono">{taskProgressPercent}% <span className="text-xs font-normal">done</span></span>
                </div>
              </div>

              {/* Real-time progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 shadow-inner overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${taskProgressPercent}%` }}
                />
              </div>

              {/* Task Items loop */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {tasks.map(t => (
                  <div 
                    key={t.id} 
                    className={`flex items-start justify-between p-3.5 rounded-xl border transition-all ${
                      t.completed 
                        ? 'bg-slate-50/60 border-slate-200' 
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 cursor-pointer select-none" onClick={() => handleToggleTask(t.id)}>
                      <button className="mt-0.5 text-indigo-600 shrink-0">
                        {t.completed ? (
                          <CheckSquare className="w-4.5 h-4.5 fill-indigo-100 text-indigo-600" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-slate-400 hover:text-slate-600" />
                        )}
                      </button>
                      
                      <div className="space-y-1">
                        <p className={`text-xs font-medium leading-relaxed ${t.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                          {t.text}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                            t.priority === 'High' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                            t.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {t.priority}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/50">
                            {t.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteTask(t.id)}
                      className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {tasks.length === 0 && (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    <ClipboardList className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    No workshop tasks currently scheduled!
                  </div>
                )}
              </div>
            </div>

            {/* Right: Quick add task card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 h-fit">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-600" />
                Schedule Custom Bench Task
              </h4>

              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Task Description</label>
                  <textarea
                    rows={2}
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="e.g. Solder a 12V buck converter for Samsung test bench panel..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Priority</label>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    >
                      <option value="High">🔴 High</option>
                      <option value="Medium">🟡 Medium</option>
                      <option value="Low">🟢 Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Category</label>
                    <select
                      value={newTaskCategory}
                      onChange={(e) => setNewTaskCategory(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    >
                      <option value="Repairs">Repairs</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Parts">Parts</option>
                      <option value="Administration">Admin</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </button>
              </form>
            </div>

          </div>
        )}

        {/* TAB 4: BENCH NOTE SCRATCHPAD */}
        {activeTab === 'scratchpad' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
            
            {/* Notes sidebar */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Scratch Log Notes</span>
                <button
                  onClick={handleCreateNewNote}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 rounded transition-colors shadow-xs"
                  title="Create scratch log"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-3 space-y-2">
                {notes.map(note => (
                  <div
                    key={note.id}
                    onClick={() => handleSelectNote(note)}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                      activeNoteId === note.id
                        ? 'bg-indigo-50/50 border-indigo-200 shadow-xs'
                        : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold text-slate-800 text-xs truncate flex-1">{note.title || 'Untitled Note'}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                        className="text-slate-400 hover:text-rose-500 p-0.5 rounded transition-colors shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{note.content}</p>
                    <div className="flex justify-between items-center mt-2.5 text-[9px] text-slate-400 border-t border-slate-100 pt-1.5">
                      <span className="font-mono">{note.date}</span>
                      <span className="font-bold px-1.5 py-0.2 bg-slate-100 rounded text-[8px] uppercase tracking-wide">{note.tag}</span>
                    </div>
                  </div>
                ))}

                {notes.length === 0 && (
                  <div className="text-center text-slate-400 text-xs py-12">
                    No scratch notes yet. Click the '+' button to start.
                  </div>
                )}
              </div>
            </div>

            {/* Note Editor */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full lg:col-span-2">
              {activeNoteId ? (
                <div className="flex flex-col h-full">
                  {/* Note header tools */}
                  <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex-1 min-w-[200px] flex items-center gap-2">
                      <input
                        type="text"
                        value={noteTitle}
                        onChange={(e) => { setNoteTitle(e.target.value); }}
                        className="font-bold text-slate-800 text-sm border-b border-transparent hover:border-slate-300 focus:border-indigo-500 px-1 focus:outline-none w-full"
                        placeholder="Scratchpad Title..."
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={noteTag}
                        onChange={(e) => { setNoteTag(e.target.value as any); }}
                        className="px-2 py-1 border border-slate-200 rounded text-xs text-slate-700 bg-white"
                      >
                        <option value="General">🏷️ General</option>
                        <option value="Diagnostic">🏷️ Diagnostic</option>
                        <option value="Symptom Log">🏷️ Symptom Log</option>
                        <option value="Parts Request">🏷️ Parts Request</option>
                        <option value="Handover">🏷️ Handover</option>
                      </select>

                      <button
                        onClick={handleSaveNote}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Log
                      </button>
                    </div>
                  </div>

                  {/* Template injector panel */}
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-100/50 flex items-center gap-2 overflow-x-auto text-[10px]">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Quick Templates:</span>
                    <button 
                      onClick={() => injectTemplate('symptom')}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all font-semibold"
                    >
                      + Device Symptom Block
                    </button>
                    <button 
                      onClick={() => injectTemplate('voltages')}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all font-semibold"
                    >
                      + Voltages Test list
                    </button>
                    <button 
                      onClick={() => injectTemplate('parts')}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all font-semibold"
                    >
                      + Parts Purchase code
                    </button>
                  </div>

                  {/* Textarea body */}
                  <div className="flex-1 p-4">
                    <textarea
                      value={noteContent}
                      onChange={(e) => { setNoteContent(e.target.value); }}
                      className="w-full h-full text-slate-800 bg-slate-50 border border-slate-150 p-4 rounded-xl text-xs font-mono leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                      placeholder="Write bench logs, TV serial numbers, or measurements here..."
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6 text-center">
                  <Bookmark className="w-12 h-12 text-slate-300 mb-2 animate-bounce" />
                  <p className="font-semibold text-slate-500">No active note selected.</p>
                  <p className="text-xs mt-1 text-slate-400">Select a note from the sidebar or click '+' to write down bench logs.</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
