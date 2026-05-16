import Sidebar from "../components/sidebar/Sidebar";
import ConversationList from "./components/ConversationList";
import getConversations from "../actions/getConversation";
import getUsers from "../actions/getUser";

export default async function ConversationsLayout({
    children
}:{children: React.ReactNode }){

    const conversations = await getConversations()
    const users = await getUsers()

    return (
        <Sidebar>
            <div className="h-full bg-[#0f0c29]">
                <ConversationList 
                users = {users}
                initialItems={conversations} />
                {children}
            </div>
        </Sidebar>
    )
}