import { FaRegWindowClose } from "react-icons/fa";

const RenderActivitySelector = ({logActivityPosition, selectedCells, activityLabels, handleLabelSelect, cellText, setCellText, setLogActivityPosition, setSelectedCells}: {logActivityPosition: {x: number, y: number} | null, selectedCells: {day: string, hour: number}[], activityLabels: any[], handleLabelSelect: (labelId: string) => void, cellText: string, setCellText: (text: string) => void, setLogActivityPosition: (position: {x: number, y: number} | null) => void, setSelectedCells: (cells: {day: string, hour: number}[]) => void}) => {
    if (!logActivityPosition || selectedCells.length === 0) return null;

    return (
      <div
        id="activity-selector"
        className="fixed bg-[#252525] p-4 rounded-lg shadow-2xl border border-[#3f3f3f] w-[22rem] z-50 text-[#e6e6e6]"
        style={{ top: logActivityPosition.y, left: logActivityPosition.x }} 
      >
        <div className="mb-3 flex justify-between items-center">
          <h3 className="text-sm font-medium">
            Log Activity ({selectedCells.length} slots)
          </h3>
          <button
            className="flex items-center gap-1 cursor-pointer text-[#999999] hover:text-[#e6e6e6]"
            onClick={() => {
              setLogActivityPosition(null);
              setSelectedCells([]);
            }}
          >
            <FaRegWindowClose className="text-lg" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {activityLabels.map((label) => (
            <button
              key={label.id}
              className="px-2 py-1 rounded text-white text-xs font-medium hover:opacity-90 transition-opacity"
              style={{ backgroundColor: label.color }}
              onClick={() => handleLabelSelect(label.id)}
            >
              {label.name}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Add a note..."
          value={cellText}
          onChange={(e) => setCellText(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && activityLabels.length > 0) {
              handleLabelSelect(activityLabels[0].id);
            }
          }}
          className="w-full px-3 py-1.5 text-sm bg-[#1e1e1e] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] placeholder-[#777]"
          autoFocus
        />
      </div>
    );
  };

export default RenderActivitySelector;