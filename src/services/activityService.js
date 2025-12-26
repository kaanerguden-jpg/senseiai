const STORAGE_KEY = 'sensei_recent_activity';

export const getRecentActivity = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error reading recent activity", error);
    return [];
  }
};

export const addToRecentActivity = (item) => {
  try {
    const current = getRecentActivity();
    // Remove if exists to push to top
    const filtered = current.filter(i => i.id !== item.id && i.title !== item.title);
    
    // Add new item with timestamp
    const newItem = {
        ...item,
        lastAccessed: new Date().toISOString()
    };
    
    // Keep max 5 items
    const updated = [newItem, ...filtered].slice(0, 5);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error("Error saving recent activity", error);
    return [];
  }
};
