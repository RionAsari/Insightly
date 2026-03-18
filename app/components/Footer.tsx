export function Footer() {
    return (
        <footer className="bg-black border-t border-gray-900 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
                    <div>
                        <h4 className="text-primary font-bold text-sm mb-6">Trader</h4>
                        <ul className="space-y-4 text-xs text-gray-400">
                            <li><a className="hover:text-white transition-colors" href="#">Overview</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Contracts</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Audits</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Help</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-primary font-bold text-sm mb-6">Markets</h4>
                        <ul className="space-y-4 text-xs text-gray-400">
                            <li><a className="hover:text-white transition-colors" href="#">Economics</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Politics</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Sports</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Pop Culture</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Suggest a Market</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-primary font-bold text-sm mb-6">Developers</h4>
                        <ul className="space-y-4 text-xs text-gray-400">
                            <li><a className="hover:text-white transition-colors" href="#">GitHub</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Documentation</a></li>
                            <li><a className="hover:text-white transition-colors flex items-center gap-2" href="#">Operational
                                Status <span
                                    className="bg-white text-black text-[10px] px-1 rounded font-bold">Major</span></a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Bug Bounty</a></li>
                            <li><a className="hover:text-white transition-colors" href="#">Brand Kit</a></li>
                        </ul>
                    </div>
                    <div>
                        <div className="border border-gray-800 rounded-2xl p-6 text-center">
                            <h4 className="text-primary font-bold text-sm mb-4">Contact us</h4>
                            <button
                                className="bg-white text-black w-full py-2 rounded font-bold text-xs mb-4 hover:bg-gray-200 transition-colors">Chatbot</button>
                            <p className="text-gray-500 text-[10px] mb-1">Say GM</p>
                            <a className="text-white text-[10px] hover:underline"
                                href="mailto:gm@insightly.fi">gm@insightly.fi</a>
                            <div className="mt-6 border-t border-gray-800 pt-4 flex justify-center">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-gray-500">Built with</span>
                                    <div className="font-bold text-white text-sm flex items-center gap-1">
                                        <span className="text-blue-400">Stark</span><span className="text-green-400">net</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="border-t border-gray-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div
                            className="w-10 h-10 bg-white text-black font-bold flex items-center justify-center rounded text-xs">
                            <svg className="text-black" fill="currentColor" height="28" viewBox="0 0 24 24" width="28"
                                xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 4h16v16H4V4z" fill="white"></path>
                                <path d="M4 4h8v8H4V4z" fill="currentColor"></path>
                            </svg>
                        </div>
                        <span className="text-3xl font-bold tracking-tight text-white display-font italic">INSIGHTLY<span
                            className="text-[0.5em] align-top text-gray-500">®</span></span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <a className="flex items-center gap-2 border border-gray-800 rounded-full px-4 py-2 text-xs text-white hover:bg-gray-900 transition-colors w-32 justify-center"
                            href="#">
                            <i className="fa-brands fa-linkedin"></i> LinkedIn
                        </a>
                        <a className="flex items-center gap-2 border border-gray-800 rounded-full px-4 py-2 text-xs text-white hover:bg-gray-900 transition-colors w-32 justify-center"
                            href="#">
                            <i className="fa-brands fa-tiktok"></i> TikTok
                        </a>
                        <a className="flex items-center gap-2 border border-gray-800 rounded-full px-4 py-2 text-xs text-white hover:bg-gray-900 transition-colors w-32 justify-center"
                            href="#">
                            <i className="fa-brands fa-facebook-f"></i> Facebook
                        </a>
                        <a className="flex items-center gap-2 border border-gray-800 rounded-full px-4 py-2 text-xs text-white hover:bg-gray-900 transition-colors w-32 justify-center"
                            href="#">
                            <i className="fa-brands fa-instagram"></i> Instagram
                        </a>
                    </div>
                </div>
                <div
                    className="border-t border-gray-900 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-gray-600">
                    <p>© Insightly 2026. Built on Starknet for the Re{'{'}define{'}'} Hackathon.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <a className="hover:text-gray-400" href="#">Terms and Conditions</a>
                        <a className="hover:text-gray-400" href="#">Privacy Policy</a>
                        <a className="hover:text-gray-400" href="#">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
