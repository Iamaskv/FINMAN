export default function Button({ text, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-orange-500 text-gray-100 px-4 py-2 rounded-lg m-3 hover:bg-orange-600"
    >
      {text}
    </button>
  );
}
