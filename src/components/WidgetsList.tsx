import React from 'react';
import { LayoutDashboard, Check, Eye, EyeOff, MoveUp, MoveDown, Maximize2, Minimize2 } from 'lucide-react';
import { DashboardWidget } from '../types';

interface WidgetsListProps {
  widgets: DashboardWidget[];
  onChangeWidgets: (widgets: DashboardWidget[]) => void;
  onReset: () => void;
}

export default function WidgetsCustomizer({ widgets, onChangeWidgets, onReset }: WidgetsListProps) {
  
  const toggleVisibility = (id: string) => {
    const updated = widgets.map(w => {
      if (w.id === id) return { ...w, visible: !w.visible };
      return w;
    });
    onChangeWidgets(updated);
  };

  const shiftOrder = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === widgets.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const copied = [...widgets];
    const temporary = copied[index];
    copied[index] = copied[targetIndex];
    copied[targetIndex] = temporary;
    
    // Recalculate strict order ranks
    const reordered = copied.map((w, idx) => ({ ...w, order: idx }));
    onChangeWidgets(reordered);
  };

  const cycleSize = (id: string) => {
    const sizeCycler: Record<'small' | 'medium' | 'large', 'small' | 'medium' | 'large'> = {
      small: 'medium',
      medium: 'large',
      large: 'small',
    };
    const updated = widgets.map(w => {
      if (w.id === id) return { ...w, size: sizeCycler[w.size] };
      return w;
    });
    onChangeWidgets(updated);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-md">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <LayoutDashboard className="h-5 w-5 text-indigo-500" />
          <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">Dashboard Layout Customizer</h4>
        </div>
        <button
          onClick={onReset}
          className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
        >
          Reset Default Layout
        </button>
      </div>

      <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-3 font-medium leading-relaxed">
        Customize, hide, resize, and re-order widgets on your main homepage dashboard to streamline your student routine.
      </p>

      <div className="space-y-1.5">
        {widgets.map((widget, i) => {
          return (
            <div 
              key={widget.id} 
              className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                widget.visible 
                  ? 'bg-slate-50/50 dark:bg-slate-850 border-slate-100 dark:border-slate-800' 
                  : 'bg-slate-100/30 dark:bg-slate-950/20 border-slate-100 opacity-60'
              }`}
            >
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleVisibility(widget.id)}
                  className={`p-1.5 rounded-lg transition ${widget.visible ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40' : 'bg-slate-200 text-slate-400'}`}
                >
                  {widget.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200">{widget.title}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">
                    size: <span className="text-indigo-500">{widget.size}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                {/* Resize trigger */}
                <button
                  onClick={() => cycleSize(widget.id)}
                  title="Cycle widget width size"
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-750 text-slate-500 text-[10px] px-1.5 font-bold"
                >
                  Resize
                </button>

                {/* Move arrows */}
                <button
                  disabled={i === 0}
                  onClick={() => shiftOrder(i, 'up')}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 disabled:opacity-30"
                >
                  <MoveUp className="h-3 w-3" />
                </button>
                <button
                  disabled={i === widgets.length - 1}
                  onClick={() => shiftOrder(i, 'down')}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 disabled:opacity-30"
                >
                  <MoveDown className="h-3 w-3" />
                </button>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
export function widgetGridClass(size: 'small' | 'medium' | 'large'): string {
  switch (size) {
    case 'small': return 'col-span-1';
    case 'medium': return 'col-span-1 md:col-span-2 lg:col-span-1';
    case 'large': return 'col-span-1 md:col-span-2 lg:col-span-2';
  }
}
