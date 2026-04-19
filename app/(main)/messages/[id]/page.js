'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { useSocket } from '@/components/providers/SocketProvider';

export default function ChatPage({ params }) {
  const { data: session } = useSession();
  const router = useRouter();
  const { socket, isConnected } = useSocket();

  const [conversationId, setConversationId] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Extract conversation ID from params
  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setConversationId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  // Fetch or create conversation
  useEffect(() => {
    if (conversationId && session) {
      initializeConversation();
    }
  }, [conversationId, session]);

  // Setup Socket.IO listeners
  useEffect(() => {
    if (!socket || !conversation) return;

    console.log('Setting up socket listeners for conversation:', conversation._id);

    // Join conversation room
    socket.emit('join_conversation', conversation._id);

    // Listen for new messages
    socket.on('new_message', (message) => {
      console.log('📨 Received new message:', message);
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.some(m => m._id === message._id)) {
          return prev;
        }
        return [...prev, message];
      });

      // Play notification sound
      if (typeof Audio !== 'undefined') {
        const audio = new Audio('/notification.mp3');
        audio.play().catch(e => console.log('Audio play failed:', e));
      }
    });

    // Listen for message deletion
    socket.on('message_deleted', (data) => {
      console.log('🗑️ Message deleted event received:', data.messageId);
      setMessages((prev) => {
        const filtered = prev.filter(msg => msg._id !== data.messageId);
        console.log(`Removed message ${data.messageId}. Messages before: ${prev.length}, after: ${filtered.length}`);
        return filtered;
      });

      // Show toast notification if not the deleting user
      if (deletingMessageId !== data.messageId) {
        toast('Message was deleted', { icon: '🗑️' });
      }
    });

    // Listen for typing indicator
    socket.on('user_typing', (data) => {
      if (data.conversationId === conversation._id && data.userId !== session.user.id) {
        setOtherUserTyping(true);
      }
    });

    socket.on('user_stop_typing', (data) => {
      if (data.conversationId === conversation._id) {
        setOtherUserTyping(false);
      }
    });

    // Listen for read receipts
    socket.on('messages_read', (data) => {
      if (data.conversationId === conversation._id) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.sender._id === session.user.id ? { ...msg, read: true } : msg
          )
        );
      }
    });

    return () => {
      console.log('Cleaning up socket listeners');
      socket.off('new_message');
      socket.off('message_deleted');
      socket.off('user_typing');
      socket.off('user_stop_typing');
      socket.off('messages_read');
    };
  }, [socket, conversation, session, deletingMessageId]);

  // Check if user is near bottom (within 100px)
  const checkIfNearBottom = () => {
    if (!messagesContainerRef.current) return true;

    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    return distanceFromBottom < 100;
  };

  // Handle scroll events to track user's scroll position
  const handleScroll = () => {
    setShouldAutoScroll(checkIfNearBottom());
  };

  // Modified scroll to bottom - only if auto-scroll is enabled
  const scrollToBottom = () => {
    if (shouldAutoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Auto-scroll only when appropriate
  useEffect(() => {
    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    const isMyMessage = session && 
      lastMessage.sender._id.toString() === session.user.id.toString();

    // Always scroll when sending own message, otherwise only if near bottom
    if (isMyMessage || shouldAutoScroll) {
      scrollToBottom();
    }
  }, [messages, shouldAutoScroll]);

  // Don't auto-scroll on typing indicator - only if already at bottom
  useEffect(() => {
    if (otherUserTyping && shouldAutoScroll) {
      scrollToBottom();
    }
  }, [otherUserTyping]);

  const initializeConversation = async () => {
    try {
      setLoading(true);

      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: conversationId })
      });

      const data = await res.json();

      if (data.success) {
        setConversation(data.conversation);
        await fetchMessages(false, data.conversation._id);
      } else {
        toast.error(data.error || 'Failed to load conversation');
      }
    } catch (err) {
      console.error('Initialize conversation error:', err);
      toast.error('Failed to load conversation');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (silent = false, convId = null) => {
    try {
      if (!silent) setLoading(true);

      const id = convId || conversation?._id;
      if (!id) return;

      const res = await fetch(`/api/conversations/${id}/messages`);
      const data = await res.json();

      if (data.success) {
        setMessages(data.messages);
        if (data.conversation) {
          setConversation(data.conversation);
        }
      } else if (!silent) {
        toast.error(data.error || 'Failed to load messages');
      }
    } catch (err) {
      if (!silent) {
        console.error('Fetch messages error:', err);
        toast.error('Failed to load messages');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const confirmDeleteMessage = (messageId) => {
    setMessageToDelete(messageId);
    setShowDeleteModal(true);
  };

  const handleDeleteMessage = async () => {
    if (!messageToDelete) return;

    const messageId = messageToDelete;
    setShowDeleteModal(false);
    setDeletingMessageId(messageId);

    try {
      console.log('Deleting message:', messageId);

      const res = await fetch(`/api/conversations/${conversation._id}/messages/${messageId}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (data.success) {
        console.log('Message deleted successfully from server');

        // Remove message from local state immediately
        setMessages((prev) => prev.filter(msg => msg._id !== messageId));

        // Emit socket event to other users
        if (socket) {
          console.log('Emitting delete_message event via socket');
          socket.emit('delete_message', {
            conversationId: conversation._id,
            messageId
          });
        } else {
          console.warn('Socket not available for emitting delete event');
        }

        toast.success('Message deleted');
      } else {
        toast.error(data.error || 'Failed to delete message');
      }
    } catch (err) {
      console.error('Delete message error:', err);
      toast.error('Failed to delete message');
    } finally {
      setDeletingMessageId(null);
      setMessageToDelete(null);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);

    if (!socket || !conversation) return;

    // Emit typing event
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { conversationId: conversation._id });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('stop_typing', { conversationId: conversation._id });
    }, 2000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim() || sending || !socket) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    // Stop typing indicator
    setIsTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    socket.emit('stop_typing', { conversationId: conversation._id });

    try {
      const res = await fetch(`/api/conversations/${conversation._id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageText })
      });

      const data = await res.json();

      if (data.success) {
        // Add message to local state
        setMessages([...messages, data.message]);

        // Emit socket event to other users
        socket.emit('send_message', {
          conversationId: conversation._id,
          message: data.message
        });
      } else {
        toast.error(data.error || 'Failed to send message');
        setNewMessage(messageText);
      }
    } catch (err) {
      console.error('Send message error:', err);
      toast.error('Failed to send message');
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const getOtherUser = () => {
    if (!conversation || !session) return null;
    return conversation.participants.find(p => p._id.toString() !== session.user.id.toString());
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-700 mb-4">Please login to access messages</p>
          <Button variant="primary" onClick={() => router.push('/login')}>
            Login
          </Button>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading conversation...</p>
        </div>
      </div>
    );
  }

  const otherUser = getOtherUser();

  if (!conversation || !otherUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-700 mb-4">Conversation not found</p>
          <Button variant="primary" onClick={() => router.push('/messages')}>
            Back to Messages
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <Card className="overflow-hidden h-[calc(100vh-8rem)] flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b bg-white flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Link href="/messages">
                    <button className="text-gray-600 hover:text-gray-900">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                  </Link>

                  <div className="relative">
                    <img 
                      src={otherUser.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser.name)}&background=random`}
                      alt={otherUser.name}
                      className="w-12 h-12 rounded-full border-2 border-blue-500"
                    />
                    <div className={`absolute bottom-0 right-0 w-3 h-3 ${isConnected ? 'bg-green-500' : 'bg-gray-400'} border-2 border-white rounded-full`}></div>
                  </div>

                  <div>
                    <Link href={`/profile/${otherUser._id}`}>
                      <h2 className="font-bold text-gray-900 hover:text-blue-600 transition-colors">
                        {otherUser.name}
                      </h2>
                    </Link>
                    <p className="text-sm text-gray-500">
                      {otherUserTyping ? 'typing...' : isConnected ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <Badge variant="success" size="sm">● Real-time</Badge>
                  ) : (
                    <Badge variant="default" size="sm">● Connecting...</Badge>
                  )}
                </div>
              </div>

              {/* Book Context Banner */}
              {conversation.book && (
                <div className="p-3 bg-blue-50 border-b flex items-center gap-3">
                  <img 
                    src={conversation.book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100&h=150&fit=crop'}
                    alt={conversation.book.title}
                    className="w-12 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="text-xs text-blue-600 font-semibold">Discussing:</p>
                    <h3 className="font-bold text-gray-900 text-sm">{conversation.book.title}</h3>
                    <p className="text-xs text-gray-600">{conversation.book.author}</p>
                  </div>
                  <Link href={`/books/${conversation.book._id}`}>
                    <Button variant="outline" size="sm">View Book</Button>
                  </Link>
                </div>
              )}

              {/* Messages Container - Added ref and onScroll handler */}
              <div 
                ref={messagesContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
              >
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💬</div>
                    <p className="text-gray-500 font-medium">No messages yet</p>
                    <p className="text-sm text-gray-400 mt-1">Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const isMe = message.sender._id.toString() === session.user.id.toString();
                    const showDate = index === 0 || 
                      formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt);

                    return (
                      <div key={message._id}>
                        {showDate && (
                          <div className="flex justify-center my-4">
                            <Badge variant="default" size="sm">{formatDate(message.createdAt)}</Badge>
                          </div>
                        )}

                        <div 
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}
                          onMouseEnter={() => setHoveredMessageId(message._id)}
                          onMouseLeave={() => setHoveredMessageId(null)}
                        >
                          <div className={`max-w-[70%] ${isMe ? 'order-2' : 'order-1'} relative`}>
                            <div
                              className={`px-4 py-2 rounded-2xl ${
                                isMe
                                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-none'
                                  : 'bg-white text-gray-900 rounded-bl-none shadow'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">{message.text}</p>
                            </div>
                            <div className={`flex items-center gap-2 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <p className="text-xs text-gray-500">
                                {formatTime(message.createdAt)}
                                {isMe && message.read && ' · Read'}
                              </p>

                              {/* Delete Button - Only show for own messages */}
                              {isMe && hoveredMessageId === message._id && (
                                <button
                                  onClick={() => confirmDeleteMessage(message._id)}
                                  disabled={deletingMessageId === message._id}
                                  className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 p-1 hover:bg-red-50 rounded"
                                  title="Delete message"
                                >
                                  {deletingMessageId === message._id ? (
                                    <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                  ) : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Typing Indicator */}
                {otherUserTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white px-4 py-2 rounded-2xl rounded-bl-none shadow">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t bg-white">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={handleInputChange}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none text-black"
                    disabled={sending || !isConnected}
                  />

                  <Button 
                    type="submit" 
                    variant="primary" 
                    className="rounded-full px-6"
                    disabled={!newMessage.trim() || sending || !isConnected}
                  >
                    {sending ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setMessageToDelete(null);
        }}
        onConfirm={handleDeleteMessage}
        title="Delete Message?"
        message="This message will be deleted for everyone in this conversation. This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
      />
    </>
  );
}