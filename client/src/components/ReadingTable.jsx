import { getSlotLabel } from '@sweety/shared';

import { formatDate } from '../utils/format.js';
import GlucoseValue from './GlucoseValue.jsx';

export default function ReadingTable({ readings, editingId, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Slot</th>
            <th scope="col" className="numeric">
              mg/dl
            </th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id} className={reading.id === editingId ? 'is-editing' : undefined}>
              <td>{formatDate(reading.date)}</td>
              <td>{getSlotLabel(reading.slot)}</td>
              <td className="numeric">
                <GlucoseValue value={reading.value} />
              </td>
              <td className="row-actions">
                <button type="button" className="link-button" onClick={() => onEdit(reading)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="link-button link-button--danger"
                  onClick={() => onDelete(reading)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
