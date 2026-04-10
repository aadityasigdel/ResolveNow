import FriendCard from "./FriendCard";

export default function FriendsList({ friends, onRemove, removingUserId, removeLoading }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {friends.map((f) => (
                <FriendCard 
                    key={f.user_id} 
                    friend={f} 
                    onRemove={onRemove}
                    isRemoving={removingUserId === f.user_id}
                    removeLoading={removeLoading}
                />
            ))}
        </div>
    );
}
