import React, { useState, useEffect } from 'react';
import { TripReportData, JobRow, ActiveHolidayTheme } from '../types';
import { computePredictedDailyWorkingHours, parseEquipmentCount } from '../utils/kmlParser';
import { Layers, X, Copy, Sparkles, ArrowRight, Camera, Monitor } from 'lucide-react';

interface MultipleProjectEquipmentModalProps {
  isOpen: boolean;
  report: TripReportData | null;
  mode: 'replace' | 'add';
  activeHolidayTheme?: ActiveHolidayTheme;
  onConfirm: (updatedReport: TripReportData, mode: 'replace' | 'add') => void;
  onCancel: () => void;
}

interface ModalThemePalette {
  backdrop: string;
  modalCard: string;
  headerBg: string;
  iconBadge: string;
  countPill: string;
  metaText: string;
  titleText: string;
  subtitleText: string;
  projectHighlightText: string;
  closeBtn: string;
  bulkBarBg: string;
  bulkBarText: string;
  bulkBarIcon: string;
  bulkBtn: string;
  bodyBg: string;
  projectCard: string;
  projectCardDivider: string;
  indexCircle: string;
  projectTitleText: string;
  jobBadge: string;
  shiftTimeText: string;
  totalLabelText: string;
  totalValueBadge: string;
  fieldLabel: string;
  cameraIcon: string;
  machineIcon: string;
  inputField: string;
  presetLabel: string;
  presetActive: string;
  presetInactive: string;
  footerBg: string;
  footerNoteText: string;
  cancelBtn: string;
  confirmBtn: string;
}

const MODAL_THEME_PALETTES: Record<ActiveHolidayTheme, ModalThemePalette> = {
  default: {
    backdrop: 'bg-slate-900/65 backdrop-blur-sm',
    modalCard: 'bg-[#ffffff] border-slate-200 shadow-2xl',
    headerBg: 'bg-gradient-to-r from-amber-50 via-amber-100/70 to-amber-50 border-b border-amber-200',
    iconBadge: 'bg-amber-500 text-slate-950 shadow-md',
    countPill: 'bg-amber-100 text-amber-950 border border-amber-300',
    metaText: 'text-slate-700',
    titleText: 'text-slate-950',
    subtitleText: 'text-slate-700',
    projectHighlightText: 'text-amber-800 font-bold',
    closeBtn: 'text-slate-600 hover:text-slate-950 hover:bg-amber-200/60',
    bulkBarBg: 'bg-slate-100 border-b border-slate-200',
    bulkBarText: 'text-slate-800',
    bulkBarIcon: 'text-amber-600',
    bulkBtn: 'bg-[#ffffff] hover:bg-amber-50 border border-slate-300 text-slate-900',
    bodyBg: 'bg-[#ffffff]',
    projectCard: 'bg-slate-50 border-slate-200 hover:border-amber-400',
    projectCardDivider: 'border-slate-200',
    indexCircle: 'bg-amber-500 text-slate-950',
    projectTitleText: 'text-slate-950',
    jobBadge: 'bg-slate-200 text-slate-900 border border-slate-300',
    shiftTimeText: 'text-slate-600',
    totalLabelText: 'text-slate-600',
    totalValueBadge: 'bg-amber-100 text-amber-950 border border-amber-300',
    fieldLabel: 'text-slate-800',
    cameraIcon: 'text-blue-600',
    machineIcon: 'text-indigo-600',
    inputField: 'bg-[#ffffff] text-slate-950 placeholder:text-slate-400 border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30',
    presetLabel: 'text-slate-600',
    presetActive: 'bg-amber-500 text-slate-950 font-bold border-amber-600 shadow-xs',
    presetInactive: 'bg-[#ffffff] text-slate-800 border-slate-300 hover:border-amber-500 hover:bg-amber-50',
    footerBg: 'bg-slate-100 border-t border-slate-200',
    footerNoteText: 'text-slate-700',
    cancelBtn: 'bg-[#ffffff] border border-slate-300 text-slate-800 hover:bg-slate-200',
    confirmBtn: 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold shadow-md',
  },
  halloween: {
    backdrop: 'bg-[#0b0314]/80 backdrop-blur-sm',
    modalCard: 'bg-[#fffaf5] border-orange-300 shadow-[0_24px_60px_rgba(10,2,20,0.75)]',
    headerBg: 'bg-gradient-to-r from-[#18072b] via-[#2f1152] to-[#18072b] border-b border-orange-500/45',
    iconBadge: 'bg-gradient-to-br from-orange-500 to-amber-500 text-slate-950 shadow-md shadow-orange-500/30',
    countPill: 'bg-orange-500/20 text-orange-200 border border-orange-400/50',
    metaText: 'text-purple-200',
    titleText: 'text-white',
    subtitleText: 'text-purple-100',
    projectHighlightText: 'text-orange-300 font-bold',
    closeBtn: 'text-purple-200 hover:text-white hover:bg-white/10',
    bulkBarBg: 'bg-orange-50 border-b border-orange-200',
    bulkBarText: 'text-[#230b38]',
    bulkBarIcon: 'text-orange-600',
    bulkBtn: 'bg-[#ffffff] hover:bg-orange-100 border border-orange-300 text-[#230b38]',
    bodyBg: 'bg-[#fffaf5]',
    projectCard: 'bg-orange-50/70 border-orange-200 hover:border-orange-500',
    projectCardDivider: 'border-orange-200',
    indexCircle: 'bg-orange-600 text-white',
    projectTitleText: 'text-[#1c082e]',
    jobBadge: 'bg-purple-100 text-purple-950 border border-purple-200',
    shiftTimeText: 'text-slate-700',
    totalLabelText: 'text-slate-700',
    totalValueBadge: 'bg-orange-100 text-orange-950 border border-orange-300',
    fieldLabel: 'text-[#1c082e]',
    cameraIcon: 'text-orange-600',
    machineIcon: 'text-purple-700',
    inputField: 'bg-[#ffffff] text-[#140724] placeholder:text-slate-400 border-orange-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30',
    presetLabel: 'text-slate-700',
    presetActive: 'bg-orange-600 text-white font-bold border-orange-700 shadow-xs',
    presetInactive: 'bg-[#ffffff] text-[#1c082e] border-orange-200 hover:border-orange-500 hover:bg-orange-100/70',
    footerBg: 'bg-orange-50 border-t border-orange-200',
    footerNoteText: 'text-slate-700',
    cancelBtn: 'bg-[#ffffff] border border-orange-300 text-[#1c082e] hover:bg-orange-100',
    confirmBtn: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold shadow-md',
  },
  christmas: {
    backdrop: 'bg-[#041d15]/75 backdrop-blur-sm',
    modalCard: 'bg-[#fcfffd] border-emerald-300 shadow-[0_24px_60px_rgba(3,24,17,0.72)]',
    headerBg: 'bg-gradient-to-r from-[#073022] via-[#7f1d1d] to-[#073022] border-b border-amber-400/50',
    iconBadge: 'bg-gradient-to-br from-amber-300 to-yellow-400 text-emerald-950 shadow-md',
    countPill: 'bg-emerald-500/25 text-emerald-100 border border-emerald-300/50',
    metaText: 'text-amber-100',
    titleText: 'text-white',
    subtitleText: 'text-emerald-50',
    projectHighlightText: 'text-amber-300 font-bold',
    closeBtn: 'text-emerald-100 hover:text-white hover:bg-white/10',
    bulkBarBg: 'bg-emerald-50 border-b border-emerald-200',
    bulkBarText: 'text-[#05291d]',
    bulkBarIcon: 'text-red-600',
    bulkBtn: 'bg-[#ffffff] hover:bg-emerald-100 border border-emerald-300 text-[#05291d]',
    bodyBg: 'bg-[#fcfffd]',
    projectCard: 'bg-emerald-50/55 border-emerald-200 hover:border-red-400',
    projectCardDivider: 'border-emerald-200',
    indexCircle: 'bg-red-700 text-white',
    projectTitleText: 'text-[#05291d]',
    jobBadge: 'bg-red-100 text-red-950 border border-red-200',
    shiftTimeText: 'text-slate-700',
    totalLabelText: 'text-slate-700',
    totalValueBadge: 'bg-emerald-100 text-emerald-950 border border-emerald-300',
    fieldLabel: 'text-[#05291d]',
    cameraIcon: 'text-emerald-700',
    machineIcon: 'text-red-700',
    inputField: 'bg-[#ffffff] text-[#052318] placeholder:text-slate-400 border-emerald-300 focus:border-red-600 focus:ring-2 focus:ring-red-600/25',
    presetLabel: 'text-slate-700',
    presetActive: 'bg-red-700 text-white font-bold border-red-800 shadow-xs',
    presetInactive: 'bg-[#ffffff] text-[#05291d] border-emerald-200 hover:border-red-500 hover:bg-red-50',
    footerBg: 'bg-emerald-50 border-t border-emerald-200',
    footerNoteText: 'text-slate-700',
    cancelBtn: 'bg-[#ffffff] border border-emerald-300 text-[#05291d] hover:bg-emerald-100',
    confirmBtn: 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-extrabold shadow-md',
  },
  new_year: {
    backdrop: 'bg-[#03071c]/80 backdrop-blur-sm',
    modalCard: 'bg-[#f8faff] border-yellow-400/70 shadow-[0_24px_60px_rgba(2,6,23,0.78)]',
    headerBg: 'bg-gradient-to-r from-[#050a1f] via-[#131e54] to-[#050a1f] border-b border-yellow-400/45',
    iconBadge: 'bg-gradient-to-br from-yellow-300 to-amber-400 text-slate-950 shadow-md',
    countPill: 'bg-yellow-400/20 text-yellow-200 border border-yellow-300/45',
    metaText: 'text-indigo-200',
    titleText: 'text-white',
    subtitleText: 'text-slate-200',
    projectHighlightText: 'text-yellow-300 font-bold',
    closeBtn: 'text-indigo-200 hover:text-white hover:bg-white/10',
    bulkBarBg: 'bg-indigo-50 border-b border-indigo-200',
    bulkBarText: 'text-slate-900',
    bulkBarIcon: 'text-amber-600',
    bulkBtn: 'bg-[#ffffff] hover:bg-yellow-50 border border-indigo-300 text-slate-900',
    bodyBg: 'bg-[#f8faff]',
    projectCard: 'bg-indigo-50/55 border-indigo-200 hover:border-yellow-500',
    projectCardDivider: 'border-indigo-200',
    indexCircle: 'bg-indigo-900 text-yellow-300',
    projectTitleText: 'text-slate-950',
    jobBadge: 'bg-indigo-100 text-indigo-950 border border-indigo-200',
    shiftTimeText: 'text-slate-700',
    totalLabelText: 'text-slate-700',
    totalValueBadge: 'bg-yellow-100 text-slate-950 border border-yellow-400',
    fieldLabel: 'text-slate-900',
    cameraIcon: 'text-indigo-700',
    machineIcon: 'text-amber-600',
    inputField: 'bg-[#ffffff] text-slate-950 placeholder:text-slate-400 border-indigo-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30',
    presetLabel: 'text-slate-700',
    presetActive: 'bg-indigo-900 text-yellow-300 font-bold border-indigo-950 shadow-xs',
    presetInactive: 'bg-[#ffffff] text-slate-900 border-indigo-200 hover:border-yellow-500 hover:bg-yellow-50',
    footerBg: 'bg-indigo-50 border-t border-indigo-200',
    footerNoteText: 'text-slate-700',
    cancelBtn: 'bg-[#ffffff] border border-indigo-300 text-slate-900 hover:bg-indigo-100',
    confirmBtn: 'bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-300 hover:to-amber-300 text-slate-950 font-extrabold shadow-md',
  },
};

interface ProjectEquipmentItem {
  id: string; // Job ID
  projectNumber: string;
  jobAssigned: string;
  startJobTime: string;
  endJobTime: string;
  cameras: string;
  machines: string;
  equipmentString: string;
}

export const MultipleProjectEquipmentModal: React.FC<MultipleProjectEquipmentModalProps> = ({
  isOpen,
  report,
  mode,
  activeHolidayTheme = 'default',
  onConfirm,
  onCancel,
}) => {
  const [items, setItems] = useState<ProjectEquipmentItem[]>([]);
  const theme = MODAL_THEME_PALETTES[activeHolidayTheme] || MODAL_THEME_PALETTES.default;

  useEffect(() => {
    if (isOpen && report && report.jobs) {
      const parsedItems: ProjectEquipmentItem[] = report.jobs.map((job) => {
        const rawEq = job.totalEquipments || '31C/5M';
        const camMatch = rawEq.match(/(\d+)\s*C/i);
        const machMatch = rawEq.match(/(\d+)\s*M/i);

        let cVal = camMatch ? camMatch[1] : '';
        let mVal = machMatch ? machMatch[1] : '';

        if (!cVal && !mVal) {
          const count = parseEquipmentCount(rawEq);
          if (count > 0) {
            cVal = String(count);
            mVal = '0';
          } else {
            cVal = '31';
            mVal = '5';
          }
        }

        return {
          id: job.id,
          projectNumber: job.projectNumber,
          jobAssigned: job.jobAssigned || 'Job',
          startJobTime: job.startJobTime,
          endJobTime: job.endJobTime,
          cameras: cVal || '31',
          machines: mVal || '5',
          equipmentString: rawEq !== 'NO DATA' ? `${cVal || '31'}C/${mVal || '5'}M` : 'NO DATA'
        };
      });

      setItems(parsedItems);
    }
  }, [isOpen, report]);

  if (!isOpen || !report) return null;

  const handleItemCameraChange = (id: string, val: string) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          const newEq = `${val || '0'}C/${item.machines || '0'}M`;
          return { ...item, cameras: val, equipmentString: newEq };
        }
        return item;
      })
    );
  };

  const handleItemMachineChange = (id: string, val: string) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          const newEq = `${item.cameras || '0'}C/${val || '0'}M`;
          return { ...item, machines: val, equipmentString: newEq };
        }
        return item;
      })
    );
  };

  const handleApplyPresetToItem = (id: string, presetEq: string) => {
    const camMatch = presetEq.match(/(\d+)\s*C/i);
    const machMatch = presetEq.match(/(\d+)\s*M/i);
    setItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          return {
            ...item,
            cameras: camMatch ? camMatch[1] : '0',
            machines: machMatch ? machMatch[1] : '0',
            equipmentString: presetEq
          };
        }
        return item;
      })
    );
  };

  const handleApplyFirstToAll = () => {
    if (items.length === 0) return;
    const source = items[0];
    setItems(prev =>
      prev.map(item => ({
        ...item,
        cameras: source.cameras,
        machines: source.machines,
        equipmentString: source.equipmentString
      }))
    );
  };

  const handleConfirm = () => {
    if (!report) return;

    const updatedJobs: JobRow[] = report.jobs.map(job => {
      const match = items.find(i => i.id === job.id);
      if (match) {
        return {
          ...job,
          totalEquipments: match.equipmentString || `${match.cameras || '0'}C/${match.machines || '0'}M`
        };
      }
      return job;
    });

    const updatedPredicted = report.isNoSchedule
      ? 'NO DATA'
      : report.isLadotExclusive
      ? '0 hour/s 0 minutes'
      : computePredictedDailyWorkingHours(
          report.rawKmlDetails?.totalDistanceMiles || 84.5,
          updatedJobs
        );

    const updatedReport: TripReportData = {
      ...report,
      jobs: updatedJobs,
      predictedDailyWorkingHours: updatedPredicted
    };

    onConfirm(updatedReport, mode);
  };

  const projectNumbersList = Array.from(new Set(items.map(i => i.projectNumber).filter(p => p && p !== 'NO DATA')));

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 ${theme.backdrop} animate-in fade-in duration-200`}>
      <div className={`relative w-full max-w-3xl rounded-2xl border flex flex-col max-h-[90vh] overflow-hidden ${theme.modalCard}`}>
        
        {/* Header */}
        <div className={`p-6 flex items-start justify-between ${theme.headerBg}`}>
          <div className="flex items-start space-x-4">
            <div className={`p-3 rounded-xl shrink-0 ${theme.iconBadge}`}>
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${theme.countPill}`}>
                  {items.length} Projects Detected
                </span>
                <span className={`text-xs font-mono ${theme.metaText}`}>
                  {report.technician} • {report.dateOfSchedule}
                </span>
              </div>
              <h2 className={`text-xl font-extrabold mt-1 ${theme.titleText}`}>
                Multiple Projects Detected — Equipment Assignment
              </h2>
              <p className={`text-xs mt-1 leading-relaxed ${theme.subtitleText}`}>
                The system scanned <strong className={theme.projectHighlightText}>{projectNumbersList.join(', ')}</strong> in this trip. Please input the assigned Equipment count (Cameras &amp; Machines) for each specific project number before proceeding.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${theme.closeBtn}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Bulk Action Bar */}
        <div className={`px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs ${theme.bulkBarBg}`}>
          <div className={`flex items-center space-x-2 ${theme.bulkBarText}`}>
            <Sparkles className={`w-4 h-4 ${theme.bulkBarIcon}`} />
            <span className="font-semibold">Quick Equipment Configuration</span>
          </div>
          <button
            type="button"
            onClick={handleApplyFirstToAll}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors shadow-xs cursor-pointer ${theme.bulkBtn}`}
          >
            <Copy className={`w-3.5 h-3.5 ${theme.bulkBarIcon}`} />
            <span>Apply Project #1 Equipment Count ({items[0]?.equipmentString || '31C/5M'}) to All</span>
          </button>
        </div>

        {/* Form Body - Scrollable Items List */}
        <div className={`p-6 overflow-y-auto space-y-4 flex-1 ${theme.bodyBg}`}>
          {items.map((item, index) => (
            <div
              key={item.id}
              className={`p-4 rounded-xl border transition-colors space-y-3 ${theme.projectCard}`}
            >
              {/* Card Header */}
              <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${theme.projectCardDivider}`}>
                <div className="flex items-center space-x-2.5">
                  <span className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${theme.indexCircle}`}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-black tracking-tight ${theme.projectTitleText}`}>
                        Project #{item.projectNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${theme.jobBadge}`}>
                        {item.jobAssigned}
                      </span>
                    </div>
                    <div className={`text-[11px] font-mono mt-0.5 ${theme.shiftTimeText}`}>
                      Shift Time: {item.startJobTime} – {item.endJobTime}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-medium ${theme.totalLabelText}`}>Total Assigned:</span>
                  <span className={`px-2.5 py-1 rounded-md font-mono font-bold text-xs ${theme.totalValueBadge}`}>
                    {item.equipmentString}
                  </span>
                </div>
              </div>

              {/* Input Fields for Cameras & Machines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className={`text-xs font-bold mb-1.5 flex items-center space-x-1.5 ${theme.fieldLabel}`}>
                    <Camera className={`w-3.5 h-3.5 ${theme.cameraIcon}`} />
                    <span>Cameras Count (C)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={item.cameras}
                    onChange={(e) => handleItemCameraChange(item.id, e.target.value)}
                    placeholder="e.g. 31"
                    className={`w-full px-3 py-2 rounded-lg border font-mono font-semibold text-sm focus:outline-hidden transition-colors ${theme.inputField}`}
                  />
                </div>

                <div>
                  <label className={`text-xs font-bold mb-1.5 flex items-center space-x-1.5 ${theme.fieldLabel}`}>
                    <Monitor className={`w-3.5 h-3.5 ${theme.machineIcon}`} />
                    <span>Machines Count (M)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={item.machines}
                    onChange={(e) => handleItemMachineChange(item.id, e.target.value)}
                    placeholder="e.g. 5"
                    className={`w-full px-3 py-2 rounded-lg border font-mono font-semibold text-sm focus:outline-hidden transition-colors ${theme.inputField}`}
                  />
                </div>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className={`text-[11px] font-semibold mr-1 ${theme.presetLabel}`}>Presets:</span>
                {['31C/5M', '34C/5M', '10C/2M', '12C/0M', 'NO DATA'].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleApplyPresetToItem(item.id, preset)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer border ${
                      item.equipmentString === preset ? theme.presetActive : theme.presetInactive
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className={`p-4 flex flex-wrap items-center justify-between gap-3 ${theme.footerBg}`}>
          <div className={`text-xs font-medium ${theme.footerNoteText}`}>
            Clicking proceed will update job equipment counts &amp; recalculate predicted daily hours.
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${theme.cancelBtn}`}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className={`px-5 py-2.5 rounded-xl text-xs flex items-center space-x-2 transition-all cursor-pointer active:scale-95 ${theme.confirmBtn}`}
            >
              <span>Confirm &amp; Proceed to Trip Report Sheet</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
