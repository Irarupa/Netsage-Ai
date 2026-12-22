import { NetworkCase, AIDiagnosis, Review, RuleCheckResult } from '../src/types.js';

export const SEED_CASES: NetworkCase[] = [
  // ==================== 1. VLAN (5 cases) ====================
  {
    id: 'case_vlan_01',
    symptom: 'Engineering PC1 on FastEthernet0/5 cannot communicate with the local default gateway (192.168.10.1) or servers.',
    topology_note: 'PC1 (192.168.10.15/24) -> SW-Core1 (Fa0/5) -> Router-Core1 (Fa0/0.10: 192.168.10.1/24, Fa0/0.20: 192.168.20.1/24)',
    show_output: `SW-Core1# show running-config interface FastEthernet0/5
interface FastEthernet0/5
 switchport access vlan 20
 switchport mode access
!
SW-Core1# show vlan brief
VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
10   Engineering                      active    Fa0/6, Fa0/7
20   Sales                            active    Fa0/5, Fa0/8`,
    expected_fault: 'Access port FastEthernet0/5 is wrongly configured on VLAN 20 (Sales) instead of VLAN 10 (Engineering).',
    osi_layer: 2,
    concept_tag: 'vlan-assignment-mismatch',
    category: 'VLAN',
    severity: 'High',
    created_at: '2026-08-15T09:12:00.000Z'
  },
  {
    id: 'case_vlan_02',
    symptom: 'CDP error messages flooding switch console; traffic between SW1 and SW2 on VLAN 100 drops intermittently.',
    topology_note: 'SW1 (Gi0/1) <--- 802.1Q Trunk Link ---> SW2 (Gi0/1)',
    show_output: `SW1# show interfaces trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      99

SW2# show interfaces trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      1

%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch detected on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1).`,
    expected_fault: 'Native VLAN mismatch on 802.1Q trunk link (SW1 has Native VLAN 99 while SW2 has Native VLAN 1).',
    osi_layer: 2,
    concept_tag: 'native-vlan-mismatch',
    category: 'VLAN',
    severity: 'Medium',
    created_at: '2026-08-15T09:30:00.000Z'
  },
  {
    id: 'case_vlan_03',
    symptom: 'Finance PCs on SW2 cannot reach the Accounting Database on SW1; ping fails with request timed out.',
    topology_note: 'Finance PCs in VLAN 30 -> SW2 (Gi0/1) ==Trunk== SW1 (Gi0/1) -> DB Server (VLAN 30)',
    show_output: `SW1# show interfaces GigabitEthernet0/1 trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      1

Port        Vlans allowed on trunk
Gi0/1       10,20

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/1       10,20`,
    expected_fault: 'Trunk port Gi0/1 on SW1 has restricted allowed VLAN list (10,20) omitting required VLAN 30 (Finance).',
    osi_layer: 2,
    concept_tag: 'trunk-allowed-vlan-pruning',
    category: 'VLAN',
    severity: 'High',
    created_at: '2026-08-15T10:00:00.000Z'
  },
  {
    id: 'case_vlan_04',
    symptom: 'Voice IP Phones plugged into FastEthernet0/10 fail to register with Cisco CallManager.',
    topology_note: 'Cisco 7960 IP Phone -> SW-Floor2 (Fa0/10) [Data: VLAN 10, Voice: VLAN 150]',
    show_output: `SW-Floor2# show running-config interface FastEthernet0/10
interface FastEthernet0/10
 switchport mode access
 switchport access vlan 10
!
SW-Floor2# show vlan id 150
VLAN id 150 not found in current database`,
    expected_fault: 'Voice VLAN 150 is not configured on interface Fa0/10 and is missing from the switch VLAN database.',
    osi_layer: 2,
    concept_tag: 'voice-vlan-missing',
    category: 'VLAN',
    severity: 'Medium',
    created_at: '2026-08-15T10:45:00.000Z'
  },
  {
    id: 'case_vlan_05',
    symptom: 'Inter-VLAN routing failure between VLAN 10 and VLAN 20 on Router-on-a-Stick setup.',
    topology_note: 'Router1 (Gi0/0.10, Gi0/0.20) <==Trunk==> Switch1 (Gi0/24)',
    show_output: `Router1# show running-config interface GigabitEthernet0/0.10
interface GigabitEthernet0/0.10
 encapsulation dot1Q 20
 ip address 192.168.10.1 255.255.255.0
!
Router1# show running-config interface GigabitEthernet0/0.20
interface GigabitEthernet0/0.20
 encapsulation dot1Q 10
 ip address 192.168.20.1 255.255.255.0`,
    expected_fault: 'Inverted 802.1Q encapsulation tags on subinterfaces (Gi0/0.10 has dot1Q 20 while Gi0/0.20 has dot1Q 10).',
    osi_layer: 3,
    concept_tag: 'router-on-a-stick-encapsulation-tag-mismatch',
    category: 'VLAN',
    severity: 'High',
    created_at: '2026-08-15T11:15:00.000Z'
  },

  // ==================== 2. Gateway (5 cases) ====================
  {
    id: 'case_gw_01',
    symptom: 'Workstation PC-Finance cannot access any remote servers or the Internet; local broadcast is fine.',
    topology_note: 'PC-Finance (192.168.50.25/24) -> SW1 -> Router R1 (Gi0/0: 192.168.50.1/24)',
    show_output: `PC-Finance Windows IP Configuration:
   IPv4 Address. . . . . . . . . . . : 192.168.50.25
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.5.1
   DNS Servers . . . . . . . . . . . : 8.8.8.8

C:\\> ping 192.168.5.1
Destination host unreachable.`,
    expected_fault: 'Default gateway on PC-Finance has a typo (192.168.5.1 instead of 192.168.50.1) in a different subnet.',
    osi_layer: 3,
    concept_tag: 'default-gateway-typo-subnet-mismatch',
    category: 'Gateway',
    severity: 'High',
    created_at: '2026-08-15T12:00:00.000Z'
  },
  {
    id: 'case_gw_02',
    symptom: 'HSRP failover redundant gateway not responding; hosts intermittently lose gateway reachability.',
    topology_note: 'R1 (Gi0/1: 10.1.1.2) & R2 (Gi0/1: 10.1.1.3), Virtual IP intended: 10.1.1.1',
    show_output: `R1# show standby brief
                     P Indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/1       1    110 P Active  local           10.1.1.3        10.1.1.1

R2# show standby brief
                     P Indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/1       2    100   Active  local           unknown         10.1.1.1`,
    expected_fault: 'HSRP group number mismatch (R1 is configured for standby group 1, while R2 is configured for group 2).',
    osi_layer: 3,
    concept_tag: 'hsrp-group-number-mismatch',
    category: 'Gateway',
    severity: 'Medium',
    created_at: '2026-08-15T12:30:00.000Z'
  },
  {
    id: 'case_gw_03',
    symptom: 'Layer 2 Switch SW-Floor3 cannot be managed via SSH from the NOC management network.',
    topology_note: 'SW-Floor3 Management SVI (VLAN 1: 10.10.10.5/24) -> Gateway Router (10.10.10.1)',
    show_output: `SW-Floor3# show running-config | include default-gateway|interface Vlan1
interface Vlan1
 ip address 10.10.10.5 255.255.255.0
!
ip default-gateway 10.10.20.1`,
    expected_fault: 'Switch default-gateway is misconfigured to 10.10.20.1 outside the Management VLAN 1 subnet (10.10.10.0/24).',
    osi_layer: 3,
    concept_tag: 'switch-svi-default-gateway-mismatch',
    category: 'Gateway',
    severity: 'Medium',
    created_at: '2026-08-15T13:00:00.000Z'
  },
  {
    id: 'case_gw_04',
    symptom: 'VRRP backup router VRRP-R2 is claiming master status simultaneously with VRRP-R1.',
    topology_note: 'R1 (192.168.1.2) & R2 (192.168.1.3), VRRP Group 10 (Virtual IP 192.168.1.1)',
    show_output: `VRRP-R1# show vrrp brief
Interface   Grp Pri Time  Own Pre State   Master addr     Group addr
Gi0/0       10  120 3218   N   Y  Master  192.168.1.2     192.168.1.1

VRRP-R2# show running-config interface GigabitEthernet0/0
interface GigabitEthernet0/0
 ip address 192.168.1.3 255.255.255.0
 vrrp 10 ip 192.168.1.1
 vrrp 10 authentication text CiscoPass123`,
    expected_fault: 'VRRP authentication mismatch: R2 requires text authentication CiscoPass123 whereas R1 has no authentication.',
    osi_layer: 3,
    concept_tag: 'vrrp-authentication-mismatch',
    category: 'Gateway',
    severity: 'High',
    created_at: '2026-08-15T13:45:00.000Z'
  },
  {
    id: 'case_gw_05',
    symptom: 'Hosts in subnet 172.16.10.0/24 cannot ping default gateway after router interface re-cabling.',
    topology_note: 'Router R1 GigabitEthernet0/0/0 -> Switch Core',
    show_output: `R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   172.16.10.1     YES manual administratively down down
GigabitEthernet0/0/1   10.0.0.1        YES manual up                    up
Serial0/1/0            unassigned      YES unset  down                  down`,
    expected_fault: 'Router interface GigabitEthernet0/0/0 is administratively down (shutdown).',
    osi_layer: 1,
    concept_tag: 'interface-administratively-down',
    category: 'Gateway',
    severity: 'High',
    created_at: '2026-08-15T14:15:00.000Z'
  },

  // ==================== 3. DHCP (5 cases) ====================
  {
    id: 'case_dhcp_01',
    symptom: 'Clients on VLAN 10 receive 169.254.x.x APIPA addresses and cannot communicate on the network.',
    topology_note: 'VLAN 10 Clients -> Switch -> Router R1 (Gi0/0.10: 192.168.10.1) -> Central DHCP Server (10.0.0.50)',
    show_output: `R1# show running-config interface GigabitEthernet0/0.10
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
!
R1# show ip dhcp server statistics
DHCP server stats: 0 requests received on local router`,
    expected_fault: 'Missing ip helper-address command on subinterface Gi0/0.10 pointing to central DHCP server 10.0.0.50.',
    osi_layer: 7,
    concept_tag: 'dhcp-relay-missing-ip-helper-address',
    category: 'DHCP',
    severity: 'High',
    created_at: '2026-08-15T15:00:00.000Z'
  },
  {
    id: 'case_dhcp_02',
    symptom: 'New laptop connects to office Wi-Fi and gets an IP address, but immediately causes IP conflict with default gateway.',
    topology_note: 'Cisco 2911 Router serving DHCP for LAN subnet 192.168.1.0/24 (Router IP: 192.168.1.1)',
    show_output: `Router# show running-config | section ip dhcp
ip dhcp pool OFFICE_LAN
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 8.8.8.8
!
Router# show ip dhcp conflict
IP address        Detection method   Detection time
192.168.1.1       Gratuitous ARP     Aug 15 2026 09:22 AM`,
    expected_fault: 'Router DHCP configuration is missing "ip dhcp excluded-address 192.168.1.1", handing out the gateway IP to clients.',
    osi_layer: 7,
    concept_tag: 'dhcp-excluded-address-missing',
    category: 'DHCP',
    severity: 'High',
    created_at: '2026-08-15T15:30:00.000Z'
  },
  {
    id: 'case_dhcp_03',
    symptom: 'Clients on Branch B cannot obtain lease; DHCP binding table shows 0 free leases in the small scope.',
    topology_note: 'Branch DHCP Pool POOL_BRANCH /29 subnet (6 usable addresses, 8 hosts present)',
    show_output: `R-Branch# show ip dhcp pool POOL_BRANCH
Pool POOL_BRANCH :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (total/usable)     : 8 / 6
 Total addresses                : 6
 Leased addresses               : 6
 Pending addresses              : 0
 Excluded addresses             : 0
 Free addresses                 : 0`,
    expected_fault: 'DHCP pool exhaustion: Subnet mask (/29) provides only 6 IP addresses which are all fully allocated.',
    osi_layer: 7,
    concept_tag: 'dhcp-scope-exhaustion',
    category: 'DHCP',
    severity: 'Medium',
    created_at: '2026-08-15T16:00:00.000Z'
  },
  {
    id: 'case_dhcp_04',
    symptom: 'DHCP Snooping is dropping legitimate DHCP offer packets from legitimate DHCP server on Switch port Gi0/24.',
    topology_note: 'DHCP Server -> SW1 Port Gi0/24 (Uplink)',
    show_output: `SW1# show ip dhcp snooping
Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs: 10,20,30
Insertion of option 82 is enabled

Interface                  Trusted    Rate limit (pps)
-----------------------    -------    ----------------
GigabitEthernet0/24        no         unlimited
FastEthernet0/1            no         15`,
    expected_fault: 'Switchport Gi0/24 connected to legitimate DHCP server is untrusted in DHCP Snooping table ("Trusted: no").',
    osi_layer: 2,
    concept_tag: 'dhcp-snooping-untrusted-uplink-port',
    category: 'DHCP',
    severity: 'High',
    created_at: '2026-08-15T16:30:00.000Z'
  },
  {
    id: 'case_dhcp_05',
    symptom: 'DHCP clients receive IP and subnet mask, but cannot resolve domain names; web browsing fails by URL.',
    topology_note: 'Router R1 DHCP pool LAN_POOL for 192.168.100.0/24',
    show_output: `R1# show running-config | section ip dhcp pool
ip dhcp pool LAN_POOL
 network 192.168.100.0 255.255.255.0
 default-router 192.168.100.1
 lease 7`,
    expected_fault: 'DHCP pool configuration lacks the "dns-server" option (e.g. dns-server 8.8.8.8 1.1.1.1).',
    osi_layer: 7,
    concept_tag: 'dhcp-option-dns-server-missing',
    category: 'DHCP',
    severity: 'Low',
    created_at: '2026-08-15T17:00:00.000Z'
  },

  // ==================== 4. DNS (4 cases) ====================
  {
    id: 'case_dns_01',
    symptom: 'Client PC can ping external IP 8.8.8.8 but fails to resolve www.cisco.com.',
    topology_note: 'Client PC (192.168.1.50) -> DNS Server configured as 192.168.1.250',
    show_output: `PC1> ipconfig /all
FastEthernet0 Connection:
   IP Address......................: 192.168.1.50
   Subnet Mask.....................: 255.255.255.0
   Default Gateway.................: 192.168.1.1
   DNS Server......................: 192.168.1.250

PC1> ping 192.168.1.250
Request timed out.
Request timed out.`,
    expected_fault: 'Client DNS Server IP is set to 192.168.1.250 which does not exist or is offline on the LAN.',
    osi_layer: 7,
    concept_tag: 'dns-server-ip-unreachable',
    category: 'DNS',
    severity: 'High',
    created_at: '2026-08-15T17:30:00.000Z'
  },
  {
    id: 'case_dns_02',
    symptom: 'Router cannot resolve hostnames in ping commands; ping server.corp.local returns Unknown host.',
    topology_note: 'Cisco Router R1 connected to Internal DNS Server 10.10.10.10',
    show_output: `R1# show running-config | include ip domain|ip name-server|ip dns
no ip domain lookup
ip name-server 10.10.10.10`,
    expected_fault: 'DNS resolution is disabled on router via "no ip domain lookup".',
    osi_layer: 7,
    concept_tag: 'no-ip-domain-lookup-disabled',
    category: 'DNS',
    severity: 'Low',
    created_at: '2026-08-15T18:00:00.000Z'
  },
  {
    id: 'case_dns_03',
    symptom: 'DNS requests through firewall router R1 fail; UDP port 53 packets are dropped in ACL inspection.',
    topology_note: 'Client 192.168.1.10 -> Router R1 (ACL 105 inbound) -> External DNS (8.8.8.8)',
    show_output: `R1# show access-lists 105
Extended IP access list 105
    10 permit tcp 192.168.1.0 0.0.0.255 any eq 80
    20 permit tcp 192.168.1.0 0.0.0.255 any eq 443
    30 deny ip any any (1420 matches)`,
    expected_fault: 'ACL 105 lacks a permit rule for UDP port 53 (DNS), blocking all DNS lookup queries.',
    osi_layer: 4,
    concept_tag: 'acl-blocking-dns-port-53',
    category: 'DNS',
    severity: 'High',
    created_at: '2026-08-15T18:30:00.000Z'
  },
  {
    id: 'case_dns_04',
    symptom: 'Internal web portal intranet.company.local resolves to public parked domain instead of internal IP 10.20.30.5.',
    topology_note: 'Internal Cisco DNS Server / Router host mapping',
    show_output: `R1# show hosts
Default domain is company.local
Name/address lookup uses domain service
Name servers are 8.8.8.8

Host                      Port  Flags      Age Type   Address(es)
router.company.local      None  (temp, OK)  0   IP     10.20.30.1
intranet.company.local    None  (temp, OK)  0   IP     203.0.113.88`,
    expected_fault: 'Static host mapping for intranet.company.local is wrongly configured to public IP 203.0.113.88 instead of 10.20.30.5.',
    osi_layer: 7,
    concept_tag: 'dns-static-host-entry-wrong-ip',
    category: 'DNS',
    severity: 'Medium',
    created_at: '2026-08-15T19:00:00.000Z'
  },

  // ==================== 5. Routing (5 cases) ====================
  {
    id: 'case_rt_01',
    symptom: 'Branch Router R1 cannot route any traffic to HQ subnets 10.100.0.0/16 or public web.',
    topology_note: 'R1 (Gi0/0: 172.16.1.2/30) <-> ISP Gateway (172.16.1.1/30)',
    show_output: `R1# show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
Gateway of last resort is not set

      172.16.0.0/16 is variably subnetted, 2 subnets, 2 masks
C        172.16.1.0/30 is directly connected, GigabitEthernet0/0
L        172.16.1.2/32 is directly connected, GigabitEthernet0/0
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/1
L        192.168.10.1/32 is directly connected, GigabitEthernet0/1`,
    expected_fault: 'Missing static default route ("ip route 0.0.0.0 0.0.0.0 172.16.1.1"); Gateway of last resort is not set.',
    osi_layer: 3,
    concept_tag: 'missing-default-static-route',
    category: 'Routing',
    severity: 'High',
    created_at: '2026-08-15T19:30:00.000Z'
  },
  {
    id: 'case_rt_02',
    symptom: 'OSPF neighbor adjacency stuck in INIT/DOWN state between Router R1 and R2 across Gi0/0.',
    topology_note: 'R1 (Gi0/0: 10.0.0.1/30, Area 0) <-> R2 (Gi0/0: 10.0.0.2/30, Area 1)',
    show_output: `R1# show ip ospf interface GigabitEthernet0/0
GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.0.0.1/30, Area 0, Attached via Interface Enable
  Process ID 1, Router ID 1.1.1.1, Network Type BROADCAST, Cost: 1

R2# show ip ospf interface GigabitEthernet0/0
GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.0.0.2/30, Area 1, Attached via Interface Enable
  Process ID 1, Router ID 2.2.2.2, Network Type BROADCAST, Cost: 1

%OSPF-4-ERRRCV: Received packet from 10.0.0.2, Area 1, mismatched Area ID in packet from GigabitEthernet0/0`,
    expected_fault: 'OSPF Area ID mismatch on link between R1 (Area 0) and R2 (Area 1).',
    osi_layer: 3,
    concept_tag: 'ospf-area-id-mismatch',
    category: 'Routing',
    severity: 'High',
    created_at: '2026-08-15T20:00:00.000Z'
  },
  {
    id: 'case_rt_03',
    symptom: 'Router R1 does not advertise LAN subnet 192.168.10.0/24 into OSPF process.',
    topology_note: 'R1 LAN (Gi0/1: 192.168.10.1/24) and WAN (Gi0/0: 10.0.0.1/30)',
    show_output: `R1# show running-config | section router ospf
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.3 area 0
 network 192.168.10.0 255.255.255.0 area 0`,
    expected_fault: 'OSPF network statement for 192.168.10.0 uses subnet mask (255.255.255.0) instead of wildcard mask (0.0.0.255).',
    osi_layer: 3,
    concept_tag: 'ospf-wildcard-mask-inverted-error',
    category: 'Routing',
    severity: 'Medium',
    created_at: '2026-08-15T20:30:00.000Z'
  },
  {
    id: 'case_rt_04',
    symptom: 'EIGRP neighbor relationship drops immediately between R1 and R2 on link Serial0/0/0.',
    topology_note: 'R1 (Se0/0/0) <-> R2 (Se0/0/0) Running EIGRP',
    show_output: `R1# show running-config | section router eigrp
router eigrp 100
 network 10.0.0.0
 auto-summary

R2# show running-config | section router eigrp
router eigrp 200
 network 10.0.0.0
 auto-summary

%DUAL-5-NBRCHANGE: IP-EIGRP(0) 100: Neighbor 10.0.0.2 is down: wrong AS`,
    expected_fault: 'EIGRP Autonomous System (AS) number mismatch (R1 configured with AS 100, R2 with AS 200).',
    osi_layer: 3,
    concept_tag: 'eigrp-as-number-mismatch',
    category: 'Routing',
    severity: 'High',
    created_at: '2026-08-15T21:00:00.000Z'
  },
  {
    id: 'case_rt_05',
    symptom: 'OSPF routing updates not exchanged across link Gi0/0 despite correct network statements.',
    topology_note: 'R1 (Gi0/0) <-> R2 (Gi0/0) point-to-point',
    show_output: `R1# show running-config | section router ospf
router ospf 1
 passive-interface GigabitEthernet0/0
 network 10.1.1.0 0.0.0.3 area 0

R1# show ip ospf neighbor
(Empty output - no neighbors found)`,
    expected_fault: 'Interface GigabitEthernet0/0 is configured as passive-interface in OSPF, suppressing OSPF Hello packet exchange.',
    osi_layer: 3,
    concept_tag: 'ospf-passive-interface-on-uplink',
    category: 'Routing',
    severity: 'Medium',
    created_at: '2026-08-15T21:30:00.000Z'
  },

  // ==================== 6. ACL (4 cases) ====================
  {
    id: 'case_acl_01',
    symptom: 'Finance workstation 192.168.10.50 cannot access HR web server at 192.168.20.100 on port 80.',
    topology_note: 'R1 (Gi0/0 inbound from Finance LAN 192.168.10.0/24) -> HR LAN (192.168.20.0/24)',
    show_output: `R1# show access-lists 101
Extended IP access list 101
    10 deny tcp 192.168.10.0 0.0.0.255 host 192.168.20.100 eq 80 (54 matches)
    20 permit tcp 192.168.10.0 0.0.0.255 host 192.168.20.100 eq 80
    30 permit ip any any

R1# show ip interface GigabitEthernet0/0
GigabitEthernet0/0 is up, line protocol is up
  Inbound access list is 101`,
    expected_fault: 'ACL 101 contains a deny rule on line 10 placed before the permit rule on line 20 for port 80.',
    osi_layer: 4,
    concept_tag: 'acl-rule-ordering-shadowing',
    category: 'ACL',
    severity: 'High',
    created_at: '2026-08-16T08:00:00.000Z'
  },
  {
    id: 'case_acl_02',
    symptom: 'All outbound traffic from engineering subnet 192.168.30.0/24 is blocked when ACL applied to Gi0/1.',
    topology_note: 'R1 Interface Gi0/1 is the outbound interface toward WAN/Internet.',
    show_output: `R1# show running-config interface GigabitEthernet0/1
interface GigabitEthernet0/1
 ip address 203.0.113.1 255.255.255.252
 ip access-group 110 in
!
R1# show access-lists 110
Extended IP access list 110
    10 permit ip 192.168.30.0 0.0.0.255 any
    20 deny ip any any (320 matches)`,
    expected_fault: 'ACL 110 is applied in the wrong direction ("in" instead of "out") on egress interface GigabitEthernet0/1.',
    osi_layer: 3,
    concept_tag: 'acl-interface-direction-mismatch-in-out',
    category: 'ACL',
    severity: 'High',
    created_at: '2026-08-16T08:30:00.000Z'
  },
  {
    id: 'case_acl_03',
    symptom: 'Telnet/SSH management access to router R1 fails for all administrators.',
    topology_note: 'Admin PC (10.0.0.15) attempting SSH to Router R1 VTY lines (10.0.0.1)',
    show_output: `R1# show running-config | section line vty
line vty 0 4
 access-class 25 in
 transport input ssh
!
R1# show access-lists 25
Standard IP access list 25
    10 permit 192.168.1.0 0.0.0.255
    20 deny any (85 matches)`,
    expected_fault: 'Standard ACL 25 on VTY lines permits only 192.168.1.0/24, blocking administrator network 10.0.0.0/24.',
    osi_layer: 7,
    concept_tag: 'vty-access-class-subnet-exclusion',
    category: 'ACL',
    severity: 'Medium',
    created_at: '2026-08-16T09:00:00.000Z'
  },
  {
    id: 'case_acl_04',
    symptom: 'Ping to remote branch router fails with "Destination unreachable - administratively prohibited" ICMP reply.',
    topology_note: 'R1 -> R2 (Gi0/0)',
    show_output: `R2# show access-lists 100
Extended IP access list 100
    10 permit tcp any any established
    20 permit udp any any eq domain
    30 deny ip any any (89 matches)

R2# show ip interface GigabitEthernet0/0 | include access list
  Inbound access list is 100`,
    expected_fault: 'ACL 100 lacks "permit icmp any any", causing implicit deny to block all ICMP echo/ping requests.',
    osi_layer: 3,
    concept_tag: 'acl-implicit-deny-blocking-icmp',
    category: 'ACL',
    severity: 'Low',
    created_at: '2026-08-16T09:30:00.000Z'
  },

  // ==================== 7. NAT (4 cases) ====================
  {
    id: 'case_nat_01',
    symptom: 'Inside hosts on subnet 192.168.1.0/24 cannot access the Internet; NAT translations table is empty.',
    topology_note: 'Inside LAN (Gi0/0) -> Router R1 -> Outside Internet (Gi0/1: 203.0.113.2)',
    show_output: `R1# show ip nat translations
(Empty table)

R1# show ip nat statistics
Total active translations: 0 (0 static, 0 dynamic, 0 extended)
Outside interfaces: GigabitEthernet0/0
Inside interfaces: GigabitEthernet0/1
Hits: 0  Misses: 120`,
    expected_fault: 'NAT inside and outside roles are inverted on interfaces (Gi0/0 configured as outside, Gi0/1 as inside).',
    osi_layer: 3,
    concept_tag: 'nat-inside-outside-interface-inversion',
    category: 'NAT',
    severity: 'High',
    created_at: '2026-08-16T10:00:00.000Z'
  },
  {
    id: 'case_nat_02',
    symptom: 'NAT Overload (PAT) is failing for newly added subnet 192.168.20.0/24; only VLAN 10 works.',
    topology_note: 'R1 PAT configuration translating inside subnets to Gi0/1 public address',
    show_output: `R1# show running-config | include ip nat inside source
ip nat inside source list 1 interface GigabitEthernet0/1 overload
!
R1# show access-lists 1
Standard IP access list 1
    10 permit 192.168.10.0 0.0.0.255 (450 matches)`,
    expected_fault: 'Standard ACL 1 referenced by NAT overload rule is missing a permit statement for subnet 192.168.20.0/24.',
    osi_layer: 3,
    concept_tag: 'nat-acl-source-subnet-omission',
    category: 'NAT',
    severity: 'Medium',
    created_at: '2026-08-16T10:30:00.000Z'
  },
  {
    id: 'case_nat_03',
    symptom: 'Static NAT for public Web Server 203.0.113.10 is not translating to internal server 192.168.1.100.',
    topology_note: 'External clients -> Router R1 (Static NAT) -> DMZ Web Server (192.168.1.100)',
    show_output: `R1# show running-config | include ip nat inside source static
ip nat inside source static 192.168.1.10 203.0.113.10

R1# show ip interface brief | include 192.168.1
GigabitEthernet0/2     192.168.1.1     YES manual up                    up`,
    expected_fault: 'Static NAT rule maps to incorrect internal IP address 192.168.1.10 instead of 192.168.1.100.',
    osi_layer: 3,
    concept_tag: 'static-nat-ip-typo',
    category: 'NAT',
    severity: 'High',
    created_at: '2026-08-16T11:00:00.000Z'
  },
  {
    id: 'case_nat_04',
    symptom: 'Users report Internet connectivity stops working after 100 active connections in Dynamic NAT pool.',
    topology_note: 'Dynamic NAT with pool PUBLIC_POOL 203.0.113.10 to 203.0.113.15',
    show_output: `R1# show running-config | include ip nat pool|ip nat inside source
ip nat pool PUBLIC_POOL 203.0.113.10 203.0.113.15 netmask 255.255.255.248
ip nat inside source list 5 pool PUBLIC_POOL

R1# show ip nat statistics
Total active translations: 6 (0 static, 6 dynamic, 0 extended)
Expired translations: 0
Pool PUBLIC_POOL :
  allocated 6, misses 285`,
    expected_fault: 'Dynamic NAT command is missing the "overload" keyword, limiting concurrent outbound sessions to only 6 IP addresses.',
    osi_layer: 3,
    concept_tag: 'nat-pool-missing-overload-keyword',
    category: 'NAT',
    severity: 'High',
    created_at: '2026-08-16T11:30:00.000Z'
  },

  // ==================== 8. Wireless (4 cases) ====================
  {
    id: 'case_wl_01',
    symptom: 'Wireless Laptop PC cannot associate with SSID "CORP_SECURE"; authentication failed message on client.',
    topology_note: 'Laptop-1 (WPA2-PSK Client) <---> Cisco WAP300N Wireless Access Point (SSID: CORP_SECURE)',
    show_output: `WAP# show wireless security
SSID: CORP_SECURE
Authentication: WPA2-Personal (AES)
Pre-Shared Key: SecureNet2026!

Laptop-1 Configuration:
SSID: CORP_SECURE
Security: WPA2-PSK
Key: Securenet2026!
Association Status: Authentication Failure (4-Way Handshake timeout)`,
    expected_fault: 'WPA2 pre-shared key case sensitivity mismatch (Laptop key has lowercase "n" in Securenet2026! vs AP uppercase "SecureNet2026!").',
    osi_layer: 2,
    concept_tag: 'wpa2-psk-passphrase-mismatch',
    category: 'Wireless',
    severity: 'Medium',
    created_at: '2026-08-16T12:00:00.000Z'
  },
  {
    id: 'case_wl_02',
    symptom: 'Wireless clients connected to SSID "GUEST_WIFI" cannot reach internal gateway or receive DHCP.',
    topology_note: 'Cisco AP Gi0/0 (VLAN Trunk) -> Switch SW1 (Fa0/12)',
    show_output: `WAP# show wireless vlan
SSID GUEST_WIFI -> VLAN 50 (Guest Network)
SSID CORP_LAN   -> VLAN 10 (Corporate Network)

SW1# show running-config interface FastEthernet0/12
interface FastEthernet0/12
 switchport mode access
 switchport access vlan 10`,
    expected_fault: 'Switchport Fa0/12 connecting the multi-SSID Access Point is configured as an access port on VLAN 10 instead of an 802.1Q trunk.',
    osi_layer: 2,
    concept_tag: 'wireless-ap-switchport-not-trunk',
    category: 'Wireless',
    severity: 'High',
    created_at: '2026-08-16T12:30:00.000Z'
  },
  {
    id: 'case_wl_03',
    symptom: 'Clients cannot discover the newly created SSID "Warehouse_Scanners" in Wi-Fi scan list.',
    topology_note: 'Warehouse AP (SSID: Warehouse_Scanners, 2.4GHz Band)',
    show_output: `AP-Warehouse# show dot11 ssid Warehouse_Scanners
SSID Warehouse_Scanners :
  VLAN: 40
  Guest Mode: Disabled (Broadcast SSID is OFF)
  Max-Associations: 50
  Radio 2.4GHz status: UP`,
    expected_fault: 'SSID broadcast is disabled ("Guest Mode: Disabled"), making the SSID hidden to standard auto-discovery scans.',
    osi_layer: 2,
    concept_tag: 'ssid-broadcast-hidden-disabled',
    category: 'Wireless',
    severity: 'Low',
    created_at: '2026-08-16T13:00:00.000Z'
  },
  {
    id: 'case_wl_04',
    symptom: 'Lightweight Access Point AP-East fails to join Cisco 2504 Wireless LAN Controller (WLC).',
    topology_note: 'AP-East (192.168.100.5) -> WLC (192.168.1.10 / CAPWAP Discovery)',
    show_output: `AP-East# show capwap client status
CAPWAP Client Status: Discovering WLC
Discovery Request sent to: 255.255.255.255 (Broadcast)
Option 43 status: Not received in DHCP offer
DNS lookup for CISCO-CAPWAP-CONTROLLER.corp: Failed (NXDOMAIN)`,
    expected_fault: 'AP-East is on a separate subnet and lacks DHCP Option 43 or DNS hostname record for WLC CAPWAP discovery.',
    osi_layer: 7,
    concept_tag: 'capwap-discovery-dhcp-option-43-missing',
    category: 'Wireless',
    severity: 'High',
    created_at: '2026-08-16T13:30:00.000Z'
  }
];

export const SEED_DIAGNOSES: AIDiagnosis[] = [
  {
    id: 'diag_vlan_01',
    case_id: 'case_vlan_01',
    root_cause: 'Access port Fa0/5 on SW-Core1 is assigned to VLAN 20 (Sales) rather than VLAN 10 (Engineering).',
    osi_layer: 2,
    confidence: 'High',
    evidence: 'SW-Core1 running-config shows "switchport access vlan 20" under FastEthernet0/5, and "show vlan brief" confirms Fa0/5 is active under VLAN 20.',
    next_command: 'show mac address-table interface FastEthernet0/5',
    fix_steps: [
      'Enter global configuration: configure terminal',
      'Select interface: interface FastEthernet0/5',
      'Change VLAN: switchport access vlan 10',
      'Verify: do show vlan brief'
    ],
    raw_response: '{"root_cause":"Access port Fa0/5 on SW-Core1 is assigned to VLAN 20 (Sales) rather than VLAN 10 (Engineering).","osi_layer":2,"confidence":"High","evidence":"SW-Core1 running-config shows \\"switchport access vlan 20\\" under FastEthernet0/5, and \\"show vlan brief\\" confirms Fa0/5 is active under VLAN 20.","next_command":"show mac address-table interface FastEthernet0/5","fix_steps":["Enter global configuration: configure terminal","Select interface: interface FastEthernet0/5","Change VLAN: switchport access vlan 10","Verify: do show vlan brief"]}',
    created_at: '2026-08-16T14:00:00.000Z'
  },
  {
    id: 'diag_vlan_02',
    case_id: 'case_vlan_02',
    root_cause: 'Native VLAN mismatch on trunk link Gi0/1 between SW1 (Native VLAN 99) and SW2 (Native VLAN 1).',
    osi_layer: 2,
    confidence: 'High',
    evidence: 'show interfaces trunk displays Native vlan 99 on SW1 and Native vlan 1 on SW2; CDP syslog explicitly reports "%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch detected on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1)".',
    next_command: 'show cdp neighbors detail',
    fix_steps: [
      'On SW2, enter configuration mode: configure terminal',
      'Select trunk interface: interface GigabitEthernet0/1',
      'Set matching native VLAN: switchport trunk native vlan 99',
      'Verify: do show interfaces trunk'
    ],
    raw_response: '{"root_cause":"Native VLAN mismatch on trunk link Gi0/1 between SW1 (Native VLAN 99) and SW2 (Native VLAN 1).","osi_layer":2,"confidence":"High","evidence":"show interfaces trunk displays Native vlan 99 on SW1 and Native vlan 1 on SW2; CDP syslog explicitly reports \\"%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch detected on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1)\\".","next_command":"show cdp neighbors detail","fix_steps":["On SW2, enter configuration mode: configure terminal","Select trunk interface: interface GigabitEthernet0/1","Set matching native VLAN: switchport trunk native vlan 99","Verify: do show interfaces trunk"]}',
    created_at: '2026-08-16T14:05:00.000Z'
  },
  {
    id: 'diag_gw_01',
    case_id: 'case_gw_01',
    root_cause: 'Default gateway IP address configured on PC-Finance (192.168.5.1) has a typo and is on the wrong subnet (should be 192.168.50.1).',
    osi_layer: 3,
    confidence: 'High',
    evidence: 'ipconfig /all lists Default Gateway 192.168.5.1 against IPv4 Address 192.168.50.25 with mask 255.255.255.0, resulting in "Destination host unreachable".',
    next_command: 'ipconfig /all',
    fix_steps: [
      'Open network adapter properties on PC-Finance',
      'Change IPv4 Default Gateway from 192.168.5.1 to 192.168.50.1',
      'Test connectivity: ping 192.168.50.1'
    ],
    raw_response: '{"root_cause":"Default gateway IP address configured on PC-Finance (192.168.5.1) has a typo and is on the wrong subnet (should be 192.168.50.1).","osi_layer":3,"confidence":"High","evidence":"ipconfig /all lists Default Gateway 192.168.5.1 against IPv4 Address 192.168.50.25 with mask 255.255.255.0, resulting in \\"Destination host unreachable\\".","next_command":"ipconfig /all","fix_steps":["Open network adapter properties on PC-Finance","Change IPv4 Default Gateway from 192.168.5.1 to 192.168.50.1","Test connectivity: ping 192.168.50.1"]}',
    created_at: '2026-08-16T14:10:00.000Z'
  },
  {
    id: 'diag_dhcp_01_flawed',
    case_id: 'case_dhcp_01',
    root_cause: 'DHCP server at 10.0.0.50 is offline or crashed because router receives 0 packets.',
    osi_layer: 7,
    confidence: 'Low',
    evidence: 'show ip dhcp server statistics shows "0 requests received on local router".',
    next_command: 'ping 10.0.0.50',
    fix_steps: [
      'Reboot DHCP server at 10.0.0.50',
      'Check DHCP service daemon status'
    ],
    raw_response: '{"root_cause":"DHCP server at 10.0.0.50 is offline or crashed because router receives 0 packets.","osi_layer":7,"confidence":"Low","evidence":"show ip dhcp server statistics shows \\"0 requests received on local router\\".","next_command":"ping 10.0.0.50","fix_steps":["Reboot DHCP server at 10.0.0.50","Check DHCP service daemon status"]}',
    created_at: '2026-08-16T14:15:00.000Z'
  },
  {
    id: 'diag_dhcp_02_flawed',
    case_id: 'case_dhcp_02',
    root_cause: 'Rogue host on network is broadcasting spoofed ARP replies.',
    osi_layer: 2,
    confidence: 'Low',
    evidence: 'show ip dhcp conflict shows "Gratuitous ARP Aug 15 2026 09:22 AM".',
    next_command: 'show ip arp',
    fix_steps: [
      'Enable Dynamic ARP Inspection (DAI) on switch'
    ],
    raw_response: '{"root_cause":"Rogue host on network is broadcasting spoofed ARP replies.","osi_layer":2,"confidence":"Low","evidence":"show ip dhcp conflict shows \\"Gratuitous ARP Aug 15 2026 09:22 AM\\".","next_command":"show ip arp","fix_steps":["Enable Dynamic ARP Inspection (DAI) on switch"]}',
    created_at: '2026-08-16T14:20:00.000Z'
  },
  {
    id: 'diag_rt_01',
    case_id: 'case_rt_01',
    root_cause: 'Missing static default route on router R1; Gateway of last resort is not set.',
    osi_layer: 3,
    confidence: 'High',
    evidence: 'show ip route outputs "Gateway of last resort is not set" and has no 0.0.0.0/0 route.',
    next_command: 'show ip route 0.0.0.0',
    fix_steps: [
      'Enter configuration mode: configure terminal',
      'Add default static route: ip route 0.0.0.0 0.0.0.0 172.16.1.1',
      'Verify: do show ip route'
    ],
    raw_response: '{"root_cause":"Missing static default route on router R1; Gateway of last resort is not set.","osi_layer":3,"confidence":"High","evidence":"show ip route outputs \\"Gateway of last resort is not set\\" and has no 0.0.0.0/0 route.","next_command":"show ip route 0.0.0.0","fix_steps":["Enter configuration mode: configure terminal","Add default static route: ip route 0.0.0.0 0.0.0.0 172.16.1.1","Verify: do show ip route"]}',
    created_at: '2026-08-16T14:25:00.000Z'
  },
  {
    id: 'diag_acl_01_flawed',
    case_id: 'case_acl_01',
    root_cause: 'Firewall hardware buffer failure caused HTTP packets to drop.',
    osi_layer: 1,
    confidence: 'Low',
    evidence: 'show access-lists 101 shows "(54 matches)".',
    next_command: 'show controller gigabitEthernet0/0',
    fix_steps: [
      'Power cycle router R1'
    ],
    raw_response: '{"root_cause":"Firewall hardware buffer failure caused HTTP packets to drop.","osi_layer":1,"confidence":"Low","evidence":"show access-lists 101 shows \\"(54 matches)\\".","next_command":"show controller gigabitEthernet0/0","fix_steps":["Power cycle router R1"]}',
    created_at: '2026-08-16T14:30:00.000Z'
  },
  {
    id: 'diag_nat_01_flawed',
    case_id: 'case_nat_01',
    root_cause: 'ISP upstream router is filtering NAT traffic.',
    osi_layer: 3,
    confidence: 'Medium',
    evidence: 'show ip nat translations shows empty table.',
    next_command: 'traceroute 8.8.8.8',
    fix_steps: [
      'Contact ISP technical support to unblock outbound ports'
    ],
    raw_response: '{"root_cause":"ISP upstream router is filtering NAT traffic.","osi_layer":3,"confidence":"Medium","evidence":"show ip nat translations shows empty table.","next_command":"traceroute 8.8.8.8","fix_steps":["Contact ISP technical support to unblock outbound ports"]}',
    created_at: '2026-08-16T14:35:00.000Z'
  },
  {
    id: 'diag_wl_01_flawed',
    case_id: 'case_wl_01',
    root_cause: 'Access point radio transmitter is defective.',
    osi_layer: 1,
    confidence: 'Low',
    evidence: 'Association Status shows "4-Way Handshake timeout".',
    next_command: 'show interfaces dot11radio 0',
    fix_steps: [
      'Replace WAP300N access point hardware'
    ],
    raw_response: '{"root_cause":"Access point radio transmitter is defective.","osi_layer":1,"confidence":"Low","evidence":"Association Status shows \\"4-Way Handshake timeout\\".","next_command":"show interfaces dot11radio 0","fix_steps":["Replace WAP300N access point hardware"]}',
    created_at: '2026-08-16T14:40:00.000Z'
  }
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev_vlan_01',
    diagnosis_id: 'diag_vlan_01',
    case_id: 'case_vlan_01',
    reviewer_name: 'Ira',
    verdict: 'Accepted',
    corrected_root_cause: null,
    correction_explanation: null,
    reviewed_at: '2026-08-16T15:00:00.000Z'
  },
  {
    id: 'rev_vlan_02',
    diagnosis_id: 'diag_vlan_02',
    case_id: 'case_vlan_02',
    reviewer_name: 'Khushi',
    verdict: 'Accepted',
    corrected_root_cause: null,
    correction_explanation: null,
    reviewed_at: '2026-08-16T15:10:00.000Z'
  },
  {
    id: 'rev_gw_01',
    diagnosis_id: 'diag_gw_01',
    case_id: 'case_gw_01',
    reviewer_name: 'Ira',
    verdict: 'Accepted',
    corrected_root_cause: null,
    correction_explanation: null,
    reviewed_at: '2026-08-16T15:15:00.000Z'
  },
  {
    id: 'rev_dhcp_01',
    diagnosis_id: 'diag_dhcp_01_flawed',
    case_id: 'case_dhcp_01',
    reviewer_name: 'Khushi',
    verdict: 'Edited',
    corrected_root_cause: 'Missing "ip helper-address 10.0.0.50" command on router subinterface GigabitEthernet0/0.10, preventing broadcast DHCP requests from reaching the remote server.',
    correction_explanation: 'The AI hallucinated that the central DHCP server was crashed. In reality, router R1 subinterface Gi0/0.10 lacks the ip helper-address relay command. Broadcast DHCP Discover packets are naturally dropped by routers at Layer 3 unless an active helper relay is configured.',
    reviewed_at: '2026-08-16T15:20:00.000Z'
  },
  {
    id: 'rev_dhcp_02',
    diagnosis_id: 'diag_dhcp_02_flawed',
    case_id: 'case_dhcp_02',
    reviewer_name: 'Khushi',
    verdict: 'Rejected',
    corrected_root_cause: 'The Cisco router DHCP pool configuration omits "ip dhcp excluded-address 192.168.1.1", resulting in the router issuing its own interface IP address to the first connecting client.',
    correction_explanation: 'The AI incorrectly diagnosed a rogue ARP spoofing attack. The Gratuitous ARP conflict in show ip dhcp conflict is normal Cisco behavior when a router hands out an address that is already in use by itself because the exclusion statement was forgotten.',
    reviewed_at: '2026-08-16T15:25:00.000Z'
  },
  {
    id: 'rev_rt_01',
    diagnosis_id: 'diag_rt_01',
    case_id: 'case_rt_01',
    reviewer_name: 'Ira',
    verdict: 'Accepted',
    corrected_root_cause: null,
    correction_explanation: null,
    reviewed_at: '2026-08-16T15:30:00.000Z'
  },
  {
    id: 'rev_acl_01',
    diagnosis_id: 'diag_acl_01_flawed',
    case_id: 'case_acl_01',
    reviewer_name: 'Khushi',
    verdict: 'Rejected',
    corrected_root_cause: 'ACL 101 rule sequence ordering error: explicit line 10 "deny tcp ... eq 80" precedes line 20 "permit tcp ... eq 80", dropping legitimate HTTP packets due to first-match top-down evaluation.',
    correction_explanation: 'The AI hallucinated hardware buffer exhaustion. Show access-lists clearly shows 54 matches on sequence 10 (deny rule). ACLs evaluate sequentially from top to bottom; putting deny before permit shadows the permit rule completely.',
    reviewed_at: '2026-08-16T15:35:00.000Z'
  },
  {
    id: 'rev_nat_01',
    diagnosis_id: 'diag_nat_01_flawed',
    case_id: 'case_nat_01',
    reviewer_name: 'Ira',
    verdict: 'Edited',
    corrected_root_cause: 'Inverted NAT interface assignment: Interface GigabitEthernet0/0 is erroneously configured with "ip nat outside" (LAN side) and GigabitEthernet0/1 with "ip nat inside" (WAN side).',
    correction_explanation: 'The AI blamed the upstream ISP. The show ip nat statistics command directly shows that Outside is assigned to Gi0/0 and Inside to Gi0/1, which is completely inverted for this topology.',
    reviewed_at: '2026-08-16T15:40:00.000Z'
  },
  {
    id: 'rev_wl_01',
    diagnosis_id: 'diag_wl_01_flawed',
    case_id: 'case_wl_01',
    reviewer_name: 'Ira',
    verdict: 'Rejected',
    corrected_root_cause: 'WPA2-Personal Pre-Shared Key (PSK) capitalization mismatch: AP requires "SecureNet2026!" (uppercase N), but laptop client was configured with "Securenet2026!" (lowercase n).',
    correction_explanation: 'The AI suggested replacing the AP hardware. Comparing the raw text shows that WPA2 passphrase is case-sensitive and the string difference between SecureNet2026! and Securenet2026! caused the 4-way handshake failure.',
    reviewed_at: '2026-08-16T15:45:00.000Z'
  }
];
