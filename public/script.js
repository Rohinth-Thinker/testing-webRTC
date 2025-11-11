
const socket = io();
let pc = null;
let localStream = null;
let remoteStream = null;

const configuration = {
    iceServers: [ { urls: 'stun:stun.l.google.com:19302' } ]
};
const constraints = { video: true, audio: true };

const turnOnBtn = document.getElementById('turn-on-btn');
const makeCallBtn = document.getElementById('make-call-btn');
const localVid = document.getElementById('local-vid');
const remoteVid = document.getElementById('remote-vid');

turnOnBtn.addEventListener('click', async () => {
    localStream = await navigator.mediaDevices.getUserMedia(constraints);
    localVid.srcObject = localStream;
    localVid.style.display = 'block';
    console.log("HELLo");
})

makeCallBtn.addEventListener('click', handleMakeCall);

function makePeerConnection() {
    pc = new RTCPeerConnection(configuration);

    if(localStream) {
        localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    }

    remoteStream = new MediaStream();
    remoteVid.srcObject = remoteStream;
    remoteVid.style.display = 'block';
    pc.ontrack = (e) => {
        e.streams.forEach(s => s.getTracks().forEach(t => remoteStream.addTrack(t)));
    }

    pc.onicecandidate = (e) => {
        if(e.candidate) {
            socket.emit('ice-candidate', {candidate: e.candidate});
        }
    }

    return pc;
}

async function handleMakeCall() {

    pc = makePeerConnection();

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('offer', {sdp: offer});

}

socket.on('offer', async ({from, sdp}) => {

    if(!pc) pc = makePeerConnection();

    const remoteDesc = new RTCSessionDescription(sdp);
    await pc.setRemoteDescription(remoteDesc);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit('answer', {sdp: answer});

})

socket.on('answer', async ({from, sdp}) => {
    if(!pc) return;
    const remoteDesc = new RTCSessionDescription(sdp);
    await pc.setRemoteDescription(remoteDesc);
})

socket.on('ice-candidate', async ({from, candidate}) => {
    if(!pc) return;

    const c = new RTCIceCandidate(candidate);
    await pc.addIceCandidate(c);
})