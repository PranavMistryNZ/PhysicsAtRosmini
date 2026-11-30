import type { TermGroup } from '../../components/content/KeyTerms';

export const termGroups: readonly TermGroup[] = [
  {
    "title": "Wave basics",
    "to": "em/basics",
    "linkText": "1.1 Wave Foundations →",
    "terms": [
      {
        "name": "Wave types",
        "meaning": "In a **transverse** wave the particles oscillate at right angles to the direction the wave travels (a string, light). In a **longitudinal** wave they oscillate parallel to it, forming compressions and rarefactions (sound)."
      },
      {
        "name": "Amplitude",
        "meaning": "The maximum displacement from the equilibrium (rest) position. For a transverse wave it is the height of a crest above the rest line; for a longitudinal wave it is the furthest a particle moves from its rest position. Unit: m."
      },
      {
        "name": "Wavelength (λ)",
        "meaning": "The distance between two neighbouring points that are in phase, such as crest to crest or compression to compression. Unit: m."
      },
      {
        "name": "Frequency (f)",
        "meaning": "The number of complete oscillations each second. It is set by the source. Unit: Hz."
      },
      {
        "name": "Period (T)",
        "meaning": "The time taken for one complete oscillation. $T = 1/f$. Unit: s."
      },
      {
        "name": "Wave speed (v)",
        "meaning": "The distance a wavefront travels each second. It is set by the medium. Unit: m s⁻¹."
      },
      {
        "name": "Wave equation",
        "meaning": "$v = f\\lambda$: wave speed equals frequency times wavelength."
      },
      {
        "name": "Pitch",
        "meaning": "How high or low a note sounds. Pitch is decided by frequency: a higher frequency is heard as a higher pitch."
      },
      {
        "name": "In phase",
        "meaning": "At the same point in the cycle at the same time, so crests line up with crests. Phase difference 0° (or a whole number of wavelengths)."
      },
      {
        "name": "Out of phase",
        "meaning": "Not at the same point in the cycle. **Exactly** out of phase means half a cycle apart (180°, or half a wavelength), so crests line up with troughs."
      },
      {
        "name": "Phase difference",
        "meaning": "How far one oscillation is ahead of or behind another, given as an angle. One full cycle is 360°."
      },
      {
        "name": "Superposition",
        "meaning": "When waves overlap, the resultant displacement at each point is the sum of the individual displacements."
      },
      {
        "name": "Constructive interference",
        "meaning": "Waves meet in phase and add to give a larger amplitude (louder sound, brighter light)."
      },
      {
        "name": "Destructive interference",
        "meaning": "Waves meet exactly out of phase and cancel to give a smaller amplitude, zero if their amplitudes are equal (quiet, dark)."
      }
    ]
  },
  {
    "title": "Standing waves, resonance and beats",
    "to": "standing/harmonics",
    "linkText": "2.2 Harmonics & Patterns →",
    "terms": [
      {
        "name": "Standing wave",
        "meaning": "The pattern formed when two waves of the same frequency and amplitude travel in opposite directions through the same medium and superpose. The pattern of nodes and antinodes stays in place; no energy is carried along it. Also called a stationary wave."
      },
      {
        "name": "Node",
        "meaning": "A point on a standing wave that never moves (zero amplitude), because the two waves always meet there exactly out of phase."
      },
      {
        "name": "Antinode",
        "meaning": "A point on a standing wave with the largest amplitude, because the two waves always meet there in phase."
      },
      {
        "name": "Fundamental frequency (1st harmonic)",
        "meaning": "The lowest frequency at which a standing wave can form, f₁. It has the longest possible wavelength for that string or pipe."
      },
      {
        "name": "Harmonic",
        "meaning": "A resonant frequency that is a whole-number multiple of the fundamental: $f_n = nf_1$."
      },
      {
        "name": "Overtone",
        "meaning": "Any resonant frequency above the fundamental, counted in order. The first overtone is the 2nd harmonic for a string or open pipe, but the 3rd harmonic for a closed pipe."
      },
      {
        "name": "Resonant frequency",
        "meaning": "A frequency at which a standing wave forms in a particular string or pipe. Driving it at this frequency gives a large amplitude."
      },
      {
        "name": "Resonance",
        "meaning": "The large-amplitude response when something is driven at one of its natural (resonant) frequencies, so that energy is added in step with the oscillation."
      },
      {
        "name": "Standing waves in strings",
        "meaning": "Both ends are fixed, so both ends are nodes. All harmonics are possible: $\\lambda_n = 2L/n$, n = 1, 2, 3 …"
      },
      {
        "name": "Standing waves in open pipes",
        "meaning": "Open at both ends, so both ends are displacement antinodes. All harmonics are possible: $\\lambda_n = 2L/n$, n = 1, 2, 3 …"
      },
      {
        "name": "Standing waves in closed pipes",
        "meaning": "Closed at one end (a node) and open at the other (an antinode). Only odd harmonics are possible: $\\lambda_n = 4L/n$, n = 1, 3, 5 …"
      },
      {
        "name": "String tension",
        "meaning": "The pulling force along a stretched string, in newtons. More tension makes waves travel faster along the string, raising the frequency."
      },
      {
        "name": "String (linear) density",
        "meaning": "The mass of each metre of string, μ, in kg m⁻¹. A heavier string carries slower waves, lowering the frequency."
      },
      {
        "name": "Timbre",
        "meaning": "The quality of a sound that lets you tell instruments apart when they play the same note. It comes from the mix of harmonics sounding together and their relative strengths."
      },
      {
        "name": "Beats",
        "meaning": "The regular rise and fall in loudness heard when two sounds of slightly different frequency arrive together and drift in and out of phase."
      },
      {
        "name": "Beat frequency",
        "meaning": "The number of loud pulses each second: $f_{\\text{beat}} = \\lvert f_1 - f_2\\rvert$. It is always positive. The note heard has the average of the two frequencies."
      }
    ]
  },
  {
    "title": "Interference and gratings",
    "to": "em/interference",
    "linkText": "1.3 Double Slit →",
    "terms": [
      {
        "name": "Diffraction",
        "meaning": "The spreading of a wave as it passes through a gap or around an obstacle. It is greatest when the gap is about the same size as the wavelength."
      },
      {
        "name": "Coherent sources",
        "meaning": "Sources with the same frequency and a constant phase relationship. They are needed for a steady interference pattern."
      },
      {
        "name": "Monochromatic",
        "meaning": "Light of a single wavelength (one colour), such as laser light."
      },
      {
        "name": "Path difference",
        "meaning": "The difference between the distances travelled by two waves from their sources to the same point. It decides whether they arrive in phase or out of phase."
      },
      {
        "name": "Two-point source interference",
        "meaning": "The steady pattern produced when waves from two coherent point sources (or two slits) overlap."
      },
      {
        "name": "Double slit",
        "meaning": "Two narrow, parallel, closely spaced slits. Light diffracts through each one, and the two slits act as coherent sources."
      },
      {
        "name": "Antinodal lines",
        "meaning": "Lines of constructive interference, where the path difference is a whole number of wavelengths (nλ). Bright for light, loud for sound."
      },
      {
        "name": "Nodal lines",
        "meaning": "Lines of destructive interference, where the path difference is a half-number of wavelengths ((n + ½)λ). Dark for light, quiet for sound."
      },
      {
        "name": "Order number (n)",
        "meaning": "The number that labels each maximum, counted outwards from the centre (n = 0). It equals the path difference in wavelengths."
      },
      {
        "name": "Central maximum (central bright fringe)",
        "meaning": "The n = 0 maximum in the middle of the pattern. The path difference is zero, so every wavelength interferes constructively there."
      },
      {
        "name": "Slit separation (d)",
        "meaning": "The distance from the centre of one slit to the centre of the next. It sets where the fringes are."
      },
      {
        "name": "Slit width",
        "meaning": "The width of each opening. A narrower slit diffracts the light through a wider angle."
      },
      {
        "name": "Small angle approximation",
        "meaning": "For small angles (below about 10°) sin θ ≈ tan θ = x/L, which turns $d\\sin\\theta = n\\lambda$ into $n\\lambda = dx/L$. It gives evenly spaced fringes."
      },
      {
        "name": "Multiple-point source interference",
        "meaning": "Interference from three or more equally spaced coherent sources. The maxima stay in the same places as for two sources, but are brighter and sharper."
      },
      {
        "name": "Diffraction grating",
        "meaning": "A plate with a very large number of equally spaced parallel slits. With N lines per metre, $d = 1/N$. It gives bright, sharp, widely spaced maxima."
      },
      {
        "name": "Spectrum",
        "meaning": "The spread of colours produced when white light is separated by wavelength. With a grating, violet is nearest the centre and red is furthest out in each order."
      }
    ]
  },
  {
    "title": "Doppler effect",
    "to": "doppler/intro",
    "linkText": "3.1 Introduction →",
    "terms": [
      {
        "name": "The Doppler effect",
        "meaning": "The change in the frequency and wavelength received by an observer when the source of the waves is moving relative to them."
      },
      {
        "name": "Source (true) frequency",
        "meaning": "The frequency the source actually emits, f. Its motion does not change it."
      },
      {
        "name": "Source (true) wavelength",
        "meaning": "The wavelength the source would produce if it were not moving: $\\lambda = v_w/f$."
      },
      {
        "name": "Apparent frequency (f′)",
        "meaning": "The frequency the observer receives. It is higher than f when the source approaches and lower when it moves away."
      },
      {
        "name": "Apparent wavelength (λ′)",
        "meaning": "The spacing of the wavefronts reaching the observer. It is shorter ahead of the moving source and longer behind it."
      },
      {
        "name": "Source velocity ($v_{s}$)",
        "meaning": "The velocity of the source through the medium."
      },
      {
        "name": "Wave velocity ($v_{w}$)",
        "meaning": "The speed of the wave through the medium. It depends only on the medium, not on the motion of the source."
      },
      {
        "name": "Relative velocity",
        "meaning": "The velocity of one object as measured from another. The Doppler shift depends on how fast the source moves towards or away from the observer."
      },
      {
        "name": "Circular wavefronts",
        "meaning": "Wavefronts spreading out evenly in all directions from a point source. From a stationary source they are evenly spaced circles with the source at the centre."
      },
      {
        "name": "Compressed wavefronts",
        "meaning": "Wavefronts squeezed closer together ahead of a moving source, giving a shorter apparent wavelength and a higher frequency."
      },
      {
        "name": "Stretched wavefronts",
        "meaning": "Wavefronts spread further apart behind a moving source, giving a longer apparent wavelength and a lower frequency."
      },
      {
        "name": "Parallel",
        "meaning": "In the same direction as the line from the source to the observer. Only the parallel part of the source’s velocity causes a Doppler shift."
      },
      {
        "name": "Perpendicular",
        "meaning": "At right angles (90°). When the source moves at right angles to the line of sight, the observer hears the true frequency at that instant."
      },
      {
        "name": "Tangential",
        "meaning": "Along the tangent to a circular path. A source moving in a circle always has a tangential velocity, which keeps changing direction."
      },
      {
        "name": "Sonic boom",
        "meaning": "The sudden loud bang heard when the shock wave from a source travelling faster than sound passes the observer."
      },
      {
        "name": "Doppler red shift",
        "meaning": "The shift of light towards longer (redder) wavelengths when its source is moving away from the observer."
      },
      {
        "name": "Doppler blue shift",
        "meaning": "The shift of light towards shorter (bluer) wavelengths when its source is moving towards the observer."
      }
    ]
  }
];
