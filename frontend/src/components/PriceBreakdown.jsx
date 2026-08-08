// Displays a component-wise price breakdown and the total price.
// snapshot is expected to look like:
// { processor: {name, price}, ram: {name, price}, ..., }
// totalPrice is a plain number.

const LABELS = [
  { field: "processor", label: "Processor" },
  { field: "ram", label: "RAM" },
  { field: "storage", label: "Storage" },
  { field: "graphicsCard", label: "Graphics Card" },
  { field: "display", label: "Display" },
  { field: "battery", label: "Battery" },
  { field: "keyboard", label: "Keyboard" },
  { field: "operatingSystem", label: "Operating System" },
];

const PriceBreakdown = ({ snapshot, totalPrice }) => {
  if (!snapshot) return null;

  return (
    <div className="bg-white rounded shadow p-4">
      <h3 className="font-semibold mb-3">Price Breakdown</h3>

      <table className="w-full text-sm">
        <tbody>
          {LABELS.map((item) => (
            <tr key={item.field} className="border-b last:border-b-0">
              <td className="py-1.5 text-gray-700">
                {item.label} ({snapshot[item.field]?.name})
              </td>
              <td className="py-1.5 text-right">
                ₹{snapshot[item.field]?.price?.toLocaleString()}
              </td>
            </tr>
          ))}
          <tr>
            <td className="py-2 font-semibold">Total Price</td>
            <td className="py-2 text-right font-semibold">
              ₹{totalPrice?.toLocaleString()}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default PriceBreakdown;
