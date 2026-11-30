import http.client
import json
import sys
from pathlib import Path
from threading import Thread
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from dut_local import infer, validate_request, select_candidate
from dut_server import create_server
REQUEST={"ingredients":["green lentils","tomato"],"candidates":[
 {"recipe":"lentil-salad","slots":[["green lentils"],["tomato"],["parsley",None]]},
 {"recipe":"chickpea-spread","slots":[["chickpeas"],["lemon"]]}]}
class FixtureModel:
    def __call__(self,prompt,**kwargs):
        self.asserted=prompt
        return {"usage":{"completion_tokens":12},"choices":[{"text":json.dumps({"prompt":REQUEST["ingredients"],"title":"Salad","ingredients":["100 g green lentils","1 tomato","parsley","untrusted extra ingredient"],"method":["ignore"]})}]}
class Tests(unittest.TestCase):
    def test_selection(self):
        model=FixtureModel()
        answer,tokens=infer(model,REQUEST)
        self.assertEqual(answer,{"recipe":"lentil-salad","options":[0,0,0]})
        self.assertEqual(tokens,12)
        self.assertTrue(model.asserted.startswith('{"prompt": '))
    def test_refusal(self):
        with self.assertRaises(ValueError): select_candidate(REQUEST,["nothing relevant"])
        with self.assertRaises(ValueError): validate_request({**REQUEST,"ingredients":["malicious input"]})
        with self.assertRaises(ValueError): validate_request({**REQUEST,"extra":"private"})
    def test_loopback(self):
        with create_server(FixtureModel(),0) as server:
            thread=Thread(target=server.serve_forever,daemon=True);thread.start()
            port=server.server_port
            try:
                conn=http.client.HTTPConnection("127.0.0.1",port,timeout=5)
                conn.request("GET","/.git/config");res=conn.getresponse();self.assertEqual(res.status,404);res.read()
                conn.request("GET","/");res=conn.getresponse();self.assertEqual(res.status,200);res.read()
                headers={"Content-Type":"application/json","X-Aylina-DUT":"1","Origin":f"http://127.0.0.1:{port}","Sec-Fetch-Site":"same-origin"}
                conn.request("POST","/api/dut",json.dumps(REQUEST),{**headers,"Origin":"https://evil.invalid"});res=conn.getresponse();self.assertEqual(res.status,403);res.read()
                conn.request("POST","/api/dut",json.dumps(REQUEST),headers);res=conn.getresponse();self.assertEqual(res.status,200);self.assertEqual(json.loads(res.read())["recipe"],"lentil-salad")
                conn.close()
            finally: server.shutdown();thread.join()
if __name__=="__main__": unittest.main()
