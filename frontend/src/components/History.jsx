const History = ({ items, onSelect }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="history-grid">
      {items.map((item) => (
        <div 
          key={item.id} 
          className="history-item"
          onClick={() => onSelect(item)}
          title={item.prompt}
        >
          <img src={item.imageUrl} alt={item.prompt} loading="lazy" />
          <div className="history-overlay">
            {item.prompt}
          </div>
        </div>
      ))}
    </div>
  );
};

export default History;
